const request = require("supertest");
const { createApp } = require("../src/app");
const { createDb } = require("../src/db");
const data = require("../fixtures/seed.json");

let app;
let db;
beforeEach(() => {
  db = createDb(data);
  app = createApp(db);
});

test("вхід із правильним паролем повертає токен", async () => {
  const res = await request(app).post("/api/login").send({ login: "teacher", password: "teacher-pass" });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeDefined();
});

test("вхід із неправильним паролем повертає 401", async () => {
  const res = await request(app).post("/api/login").send({ login: "teacher", password: "wrong" });
  expect(res.status).toBe(401);
});

test("пошук за частиною імені знаходить студентку", async () => {
  const res = await request(app).get("/api/students/search").query({ name: "Бондар" });
  expect(res.body.map((s) => s.id)).toEqual([2]);
});

test("некоректний ідентифікатор повертає 400", async () => {
  const res = await request(app).get("/api/students/abc/average");
  expect(res.status).toBe(400);
});

test("пагінація повертає повний розмір сторінки та залишок на наступній", async () => {
  const firstPage = await request(app).get("/api/students?page=1");
  const secondPage = await request(app).get("/api/students?page=2");

  expect(firstPage.body).toHaveLength(5);
  expect(secondPage.body).toHaveLength(2);
});

test.each(["0", "-1", "1.5", "1e0", "9007199254740992"])(
  "некоректний номер сторінки %s повертає 400",
  async (page) => {
    const res = await request(app).get("/api/students").query({ page });
    expect(res.status).toBe(400);
  },
);

test("пошук безпечно обробляє апостроф у значенні", async () => {
  const res = await request(app).get("/api/students/search").query({ name: "O'Brien" });

  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

test("пошук обробляє символи LIKE як текст, а не wildcard", async () => {
  const res = await request(app).get("/api/students/search").query({ name: "%" });

  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

test("середній бал студента без оцінок повертається як null", async () => {
  const res = await request(app).get("/api/students/7/average");

  expect(res.status).toBe(200);
  expect(res.body).toEqual({ average: null });
});

test.each(["1.0", "1e0", "9007199254740992"])(
  "неканонічний або неточний ідентифікатор %s повертає 400",
  async (id) => {
    const res = await request(app).get(`/api/students/${id}/average`);
    expect(res.status).toBe(400);
  },
);

test("лише користувач із роллю teacher може видаляти студентів", async () => {
  const studentLogin = await request(app)
    .post("/api/login")
    .send({ login: "student", password: "student-pass" });
  const denied = await request(app)
    .delete("/api/students/1")
    .set("Authorization", `Bearer ${studentLogin.body.token}`);
  const teacherLogin = await request(app)
    .post("/api/login")
    .send({ login: "teacher", password: "teacher-pass" });
  const allowed = await request(app)
    .delete("/api/students/1")
    .set("Authorization", `Bearer ${teacherLogin.body.token}`);

  expect(denied.status).toBe(403);
  expect(allowed.status).toBe(204);
  expect(db.prepare("SELECT id FROM students WHERE id = ?").get(1)).toBeUndefined();
  expect(db.prepare("SELECT student_id FROM grades WHERE student_id = ?").all(1)).toEqual([]);
});

test("помилка видалення відкочує видалення оцінок і не повертає стек", async () => {
  const teacherLogin = await request(app)
    .post("/api/login")
    .send({ login: "teacher", password: "teacher-pass" });
  const gradesBefore = db.prepare("SELECT student_id FROM grades WHERE student_id = ?").all(1);
  db.exec(`
    CREATE TRIGGER reject_student_delete
    BEFORE DELETE ON students
    BEGIN
      SELECT RAISE(ABORT, 'delete blocked');
    END;
  `);
  const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});

  try {
    const res = await request(app)
      .delete("/api/students/1")
      .set("Authorization", `Bearer ${teacherLogin.body.token}`);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Внутрішня помилка сервера" });
    expect(db.prepare("SELECT id FROM students WHERE id = ?").get(1)).toBeDefined();
    expect(db.prepare("SELECT student_id FROM grades WHERE student_id = ?").all(1)).toEqual(gradesBefore);
  } finally {
    errorLog.mockRestore();
  }
});

test("HTML-картка екранує дані студента", async () => {
  const htmlData = {
    students: [{ id: 1, name: "<script>alert(1)</script>", group: "A&B" }],
    grades: [],
    users: [],
  };
  const htmlApp = createApp(createDb(htmlData));
  const res = await request(htmlApp).get("/api/students/1/card");

  expect(res.status).toBe(200);
  expect(res.text).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  expect(res.text).toContain("A&amp;B");
  expect(res.text).toContain("Немає оцінок");
});

test("порожнє тіло запиту на вхід повертає 400", async () => {
  const res = await request(app).post("/api/login").send({});
  expect(res.status).toBe(400);
});

test("порожній список студентів повертається як порожній масив", async () => {
  const emptyApp = createApp(createDb({ students: [], grades: [], users: [] }));
  const res = await request(emptyApp).get("/api/students");

  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

test("видалення неіснуючого студента не змінює пов'язані записи", async () => {
  const teacherLogin = await request(app)
    .post("/api/login")
    .send({ login: "teacher", password: "teacher-pass" });
  db.prepare("INSERT INTO grades (student_id, value) VALUES (?, ?)").run(99, 5);

  const res = await request(app)
    .delete("/api/students/99")
    .set("Authorization", `Bearer ${teacherLogin.body.token}`);

  expect(res.status).toBe(404);
  expect(db.prepare("SELECT student_id, value FROM grades WHERE student_id = ?").all(99)).toEqual([
    { student_id: 99, value: 5 },
  ]);
});

test("зміна ролі облікового запису анулює старий токен для видалення", async () => {
  const teacherLogin = await request(app)
    .post("/api/login")
    .send({ login: "teacher", password: "teacher-pass" });
  db.prepare("UPDATE users SET role = ? WHERE login = ?").run("student", "teacher");

  const res = await request(app)
    .delete("/api/students/1")
    .set("Authorization", `Bearer ${teacherLogin.body.token}`);

  expect(res.status).toBe(401);
  expect(db.prepare("SELECT id FROM students WHERE id = ?").get(1)).toBeDefined();
});
