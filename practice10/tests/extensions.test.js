const request = require("supertest");
const { createApp } = require("../src/app");
const { fineFor } = require("../src/fines");
const { readerTypeLabel } = require("../src/utils/labels");
const { getJournal, clearJournal } = require("../src/notifications/fineJournal");

const LIB = { "X-Token": "t-librarian" };

beforeEach(() => {
  clearJournal();
});

test("штраф гостя за 3 дні прострочення становить 30 грн", () => {
  expect(fineFor("guest", 3)).toBe(30);
});

test("штраф гостя за 40 днів становить 200 грн", () => {
  expect(fineFor("guest", 40)).toBe(200);
});

test("readerTypeLabel(\"guest\") повертає «Гість»", () => {
  expect(readerTypeLabel("guest")).toBe("Гість");
});

test("повернення книги гостем через API нараховує правильний штраф", async () => {
  const seed = {
    readers: [
      { id: 4, name: "Гість Тестовий", type: "guest", email: "guest@example.edu.ua" },
    ],
  };
  const app = createApp({ seed });

  const issue = await request(app)
    .post("/api/loans")
    .set(LIB)
    .send({ readerId: 4, bookId: 10, date: "2026-09-01" });

  expect(issue.status).toBe(201);

  const returned = await request(app)
    .post(`/api/loans/${issue.body.id}/return`)
    .set(LIB)
    .send({ date: "2026-09-18" });

  expect(returned.status).toBe(200);
  expect(returned.body.overdueDays).toBe(3);
  expect(returned.body.fine).toBe(30);
});

test("повернення книги зі штрафом додає запис до журналу", async () => {
  const seed = {
    readers: [
      { id: 4, name: "Гість Тестовий", type: "guest", email: "guest@example.edu.ua" },
    ],
  };
  const app = createApp({ seed });

  const issue = await request(app)
    .post("/api/loans")
    .set(LIB)
    .send({ readerId: 4, bookId: 10, date: "2026-09-01" });

  await request(app)
    .post(`/api/loans/${issue.body.id}/return`)
    .set(LIB)
    .send({ date: "2026-09-18" });

  expect(getJournal()).toEqual([
    {
      loanId: issue.body.id,
      reader: seed.readers[0],
      overdueDays: 3,
      fine: 30,
    },
  ]);
});

test("повернення книги вчасно не додає запису", async () => {
  const seed = {
    readers: [
      { id: 4, name: "Гість Тестовий", type: "guest", email: "guest@example.edu.ua" },
    ],
  };
  const app = createApp({ seed });

  const issue = await request(app)
    .post("/api/loans")
    .set(LIB)
    .send({ readerId: 4, bookId: 10, date: "2026-09-01" });

  await request(app)
    .post(`/api/loans/${issue.body.id}/return`)
    .set(LIB)
    .send({ date: "2026-09-15" });

  expect(getJournal()).toHaveLength(0);
});
