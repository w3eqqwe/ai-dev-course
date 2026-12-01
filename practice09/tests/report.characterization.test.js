const { buildReport } = require("../src/report");
const group = require("./fixtures/group.json");

describe("buildReport characterization", () => {
  test("відображає повну відомість у звичайному режимі", () => {
    expect(buildReport(group, undefined)).toMatchSnapshot();
  });

  test("відображає повну відомість у скороченому режимі", () => {
    expect(buildReport(group, { short: true })).toMatchSnapshot();
  });

  test("обробляє порожню групу", () => {
    expect(buildReport({ group: "Порожня", students: [] })).toBe(
      "Відомість успішності\n" +
        "Група: Порожня\n" +
        "------------------------------\n" +
        "------------------------------\n" +
        "Середній бал групи: 0.0 (незадовільно)\n" +
        "Потребують уваги: немає\n",
    );
  });

  test("студента без оцінок показує як н/а і виключає із середнього бала групи", () => {
    const report = buildReport({
      group: "Без оцінок",
      students: [
        { name: "Оцінка Є", grades: [4] },
        { name: "Оцінок Немає", grades: [] },
      ],
    });

    expect(report).toContain("Оцінок Немає — н/а\n");
    expect(report).toContain("Середній бал групи: 4.0 (добре)\n");
    expect(report).toContain("Потребують уваги: немає\n");
  });

  test("класифікує граничні середні оцінки 4.5, 3.5 і 2.5", () => {
    const report = buildReport({
      group: "Межі",
      students: [
        { name: "Оцінка Відмінна", grades: [4.5] },
        { name: "Оцінка Добра", grades: [3.5] },
        { name: "Оцінка Достатня", grades: [2.5] },
      ],
    });

    expect(report).toContain("Оцінка Відмінна — 4.5 (відмінно)\n");
    expect(report).toContain("Оцінка Добра — 3.5 (добре)\n");
    expect(report).toContain("Оцінка Достатня — 2.5 (задовільно)\n");
    expect(report).toContain("Середній бал групи: 3.5 (добре)\n");
    expect(report).toContain("Потребують уваги: немає\n");
  });

  test.each([
    [[5], "Середній бал групи: 5.0 (відмінно)\n"],
    [[4], "Середній бал групи: 4.0 (добре)\n"],
    [[2], "Середній бал групи: 2.0 (незадовільно)\n"],
  ])("зберігає категорію середнього бала групи для оцінок %p", (grades, expected) => {
    expect(
      buildReport({
        group: "Одна",
        students: [{ name: "Один Студент", grades }],
      }),
    ).toContain(expected);
  });

  test("opts зі значеннями undefined, null та {} дає звичайний формат", () => {
    const expected = buildReport(group, undefined);

    expect(buildReport(group, undefined)).toBe(expected);
    expect(buildReport(group, null)).toBe(expected);
    expect(buildReport(group, {})).toBe(expected);
  });
});
