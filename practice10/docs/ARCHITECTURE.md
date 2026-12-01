# Архітектура бібліотечного сервісу

## Призначення

`library-service` — навчальний HTTP-сервіс бібліотеки коледжу. Він дозволяє переглядати активні видачі, видавати й повертати книги, розраховувати штрафи та надсилати повідомлення про видачу або штраф. Застосунок побудований на Express; поточний репозиторій зберігає видачі в пам’яті процесу.

## Структура каталогів

| Каталог | Призначення |
|---|---|
| `src/routes/` | HTTP-ендпойнти видач та штрафів читача: [`loans.js`](../src/routes/loans.js), [`readers.js`](../src/routes/readers.js). |
| `src/services/` | Бізнес-операції: видача, повернення, підрахунок прострочення та агрегування штрафів у [`loanService.js`](../src/services/loanService.js). |
| `src/repositories/` | Створення репозиторію, in-memory доступ до читачів і видач та початкові дані: [`index.js`](../src/repositories/index.js), [`memoryRepository.js`](../src/repositories/memoryRepository.js), [`seed.json`](../src/repositories/seed.json). |
| `src/middleware/` | Журналювання запитів та автентифікація/перевірка ролей: [`requestLog.js`](../src/middleware/requestLog.js), [`auth.js`](../src/middleware/auth.js). |
| `src/fines/` | Вибір і застосування правил штрафу: [`index.js`](../src/fines/index.js), [`rules.js`](../src/fines/rules.js). |
| `src/notifications/` | Події видачі/повернення, email-сповіщення, поштовий адаптер і журнал штрафів: [`events.js`](../src/notifications/events.js), [`emailNotifier.js`](../src/notifications/emailNotifier.js), [`mailAdapter.js`](../src/notifications/mailAdapter.js), [`fineJournal.js`](../src/notifications/fineJournal.js). |
| `src/utils/` | Допоміжна робота з датами та підписи типів читачів: [`dates.js`](../src/utils/dates.js), [`labels.js`](../src/utils/labels.js). |
| `vendor/` | Імітація зовнішнього поштового клієнта в [`mail-client.js`](../vendor/mail-client.js); листи записуються в пам’ять, а не відправляються реальним поштовим сервером. |
| `tests/` | API- та розширювальні тести. |
| `docs/` | Документація проєкту. |

Точка запуску — [`src/server.js`](../src/server.js); [`src/app.js`](../src/app.js) створює Express-застосунок і з’єднує маршрути, сервіс, репозиторій та спостерігачів.

## Ланцюжок HTTP-запиту

У `createApp()` запит проходить через JSON-парсер, `requestLog`, глобальний `authenticate`, а далі — відповідний маршрутизатор. Неавтентифікований запит отримує 401. Маршрут передає дані сервісу; сервіс застосовує бізнес-правила та звертається до репозиторію. Помилки сервісу передаються Express-обробнику помилок у `app.js`.

Для `POST /api/loans` маршрут вимагає роль бібліотекаря, а сервіс знаходить читача, задає строк у 14 днів і зберігає видачу. Для `POST /api/loans/:id/return` сервіс знаходить незакриту видачу, обчислює прострочення, вибирає штраф за типом читача, зберігає результат і публікує `loan:returned`. Спостерігачі надсилають відповідний лист і додають позитивний штраф до журналу. Поштовий адаптер викликає `MailClient`.

`GET /api/readers/:id/fines` обмежує доступ: бібліотекар може запитувати будь-якого читача, а читач — тільки себе. Маршрут викликає сервіс, який перевіряє читача через репозиторій і повертає `{ readerId, total, loans }` для повернених видач зі штрафом. Неіснуючий читач дає 404, а запит до чужого профілю читачем — 403.

## Патерни проєктування

Наведені назви описують підтверджені структури коду; де реалізація спрощена, це зазначено.

1. **Strategy (GoF, функціональна форма):** [`src/fines/rules.js`](../src/fines/rules.js) містить функції правил для `student`, `teacher`, `staff` і `guest`; [`src/fines/index.js`](../src/fines/index.js) вибирає їх за типом читача. Це ізолює алгоритми нарахування.
2. **Simple Factory (фабричний підхід):** [`src/repositories/index.js`](../src/repositories/index.js) функцією `createRepository()` створює `MemoryRepository` за типом сховища. Це не Abstract Factory і не повна GoF Factory Method.
3. **Repository (архітектурний):** [`src/repositories/memoryRepository.js`](../src/repositories/memoryRepository.js) надає методи пошуку та збереження, приховуючи `Map` від сервісу. Реалізація спрощена й наразі лише in-memory.
4. **Observer (GoF):** [`src/notifications/events.js`](../src/notifications/events.js) експортує `EventEmitter`; сервіс публікує події, а [`emailNotifier.js`](../src/notifications/emailNotifier.js) і [`fineJournal.js`](../src/notifications/fineJournal.js) підписуються на повернення. Це додає побічні дії без вбудовування їх у бізнес-операцію.
5. **Adapter (GoF):** [`src/notifications/mailAdapter.js`](../src/notifications/mailAdapter.js) перетворює `notify(reader, subject, text)` на формат `MailClient.deliver()`. Інтеграцію можна замінити локально в адаптері.
6. **Chain of Responsibility (middleware-пайплайн Express):** [`src/app.js`](../src/app.js) реєструє обробники послідовно, а [`src/middleware/auth.js`](../src/middleware/auth.js) передає запит далі через `next()`. Це CoR-подібний ланцюжок middleware, а не окрема класична ієрархія обробників GoF.
7. **Dependency Injection (архітектурний):** [`src/app.js`](../src/app.js) створює репозиторій і передає його у `createLoanService()`, а сервіс передається маршрутизаторам. Це ручне впровадження залежностей без IoC-контейнера.

## Реалізовані розширення

- **Тип `guest`:** [`src/fines/rules.js`](../src/fines/rules.js) нараховує 10 грн за день прострочення, максимум 200 грн; [`src/utils/labels.js`](../src/utils/labels.js) повертає підпис «Гість»; [`src/repositories/seed.json`](../src/repositories/seed.json) містить читача-гостя з унікальним ID.
- **Журнал штрафів:** [`src/notifications/fineJournal.js`](../src/notifications/fineJournal.js) слухає `loan:returned` і записує номер видачі, читача, дні прострочення та суму лише коли `fine > 0`. Експортує `getJournal()` і `clearJournal()`.
- **API штрафів читача:** [`src/routes/readers.js`](../src/routes/readers.js) надає `GET /api/readers/:id/fines`, а сервіс агрегує суму штрафів і кількість повернених книг зі штрафом через репозиторій.
