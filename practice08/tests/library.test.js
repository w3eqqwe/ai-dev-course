const lib = require("../src/library");

const reader = { id: 1, card: "KP-0123/26", active: true };

test("номер квитка у правильному форматі приймається", () => {
  expect(lib.isValidCard("KP-0123/26")).toBe(true);
  expect(lib.isValidCard("ZV-9876/25")).toBe(true);
});

test("номер квитка з неправильним префіксом відхиляється", () => {
  expect(lib.isValidCard("AB-0123/26")).toBe(false);
});

test("строк повернення — через 14 днів після видачі", () => {
  const due = lib.dueDate(new Date(2026, 8, 1));
  expect(due).toEqual(new Date(2026, 8, 15));
});

test("дата видачі не змінюється при обчисленні строки повернення", () => {
  const issueDate = new Date(2026, 8, 1);
  const originalIssueDate = new Date(issueDate);

  lib.dueDate(issueDate);

  expect(issueDate).toEqual(originalIssueDate);
});

test("повернення вчасно — без штрафу", () => {
  expect(lib.calculateFine(new Date(2026, 8, 15), new Date(2026, 8, 14))).toBe(0);
});

test("запізнення на 2 дні — штраф 10 грн", () => {
  expect(lib.calculateFine(new Date(2026, 8, 15), new Date(2026, 8, 17))).toBe(10);
});

test("прострочення на межі місяців — штраф за всі дні", () => {
  expect(lib.calculateFine(new Date(2026, 8, 28), new Date(2026, 9, 3))).toBe(25);
});

test("новий активний читач без книг може взяти книгу", () => {
  const newReader = { id: 2, card: "ZV-0456/26", active: true };

  expect(lib.canBorrow(newReader, [])).toBe(true);
});

test("читач із трьома книгами не може взяти четверту", () => {
  const loans = [1, 2, 3].map((bookId) => ({ readerId: 1, bookId, returnedAt: null }));
  expect(lib.canBorrow(reader, loans)).toBe(false);
});

test("неповернену книгу можна продовжити на 7 днів один раз", () => {
  const due = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const expectedDue = new Date(due);
  expectedDue.setDate(expectedDue.getDate() + 7);
  const loan = { due, returnedAt: null };

  expect(lib.renewLoan(loan)).toBe(loan);
  expect(loan.due).toEqual(expectedDue);
  expect(loan.renewed).toBe(true);
});

test("повторне продовження заборонене", () => {
  const loan = {
    due: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    returnedAt: null,
  };
  lib.renewLoan(loan);
  const renewedDue = new Date(loan.due);

  expect(() => lib.renewLoan(loan)).toThrow();
  expect(loan.due).toEqual(renewedDue);
});

test("повернену книгу не можна продовжити", () => {
  const loan = {
    due: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    returnedAt: new Date(),
  };

  expect(() => lib.renewLoan(loan)).toThrow();
});

test("прострочену книгу не можна продовжити", () => {
  const loan = {
    due: new Date(Date.now() - 24 * 60 * 60 * 1000),
    returnedAt: null,
  };

  expect(() => lib.renewLoan(loan)).toThrow();
});
