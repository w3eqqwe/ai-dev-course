const express = require("express");
const students = require("./students");
const { requireAuth, requireRole, login } = require("./auth");
const { PAGE_SIZE } = require("./config");

/** Перевіряє, що :id — додатне ціле число */
function validateId(req, res, next) {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ error: "Некоректний ідентифікатор" });
  }
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) return res.status(400).json({ error: "Некоректний ідентифікатор" });
  req.studentId = id;
  next();
}

function escapeHtml(value) {
  const replacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return String(value).replace(/[&<>"']/g, (character) => replacements[character]);
}

function createApp(db) {
  const app = express();
  app.use(express.json());

  app.post("/api/login", (req, res) => {
    const { login: loginName, password } = req.body || {};
    if (typeof loginName !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Потрібні логін і пароль" });
    }
    const token = login(db, loginName, password);
    if (!token) return res.status(401).json({ error: "Невірний логін або пароль" });
    res.json({ token });
  });

  app.get("/api/students", (req, res) => {
    const rawPage = req.query.page;
    if (rawPage !== undefined && (typeof rawPage !== "string" || !/^[1-9]\d*$/.test(rawPage))) {
      return res.status(400).json({ error: "Некоректний номер сторінки" });
    }
    const page = rawPage === undefined ? 1 : Number(rawPage);
    if (!Number.isSafeInteger(page) || !Number.isSafeInteger((page - 1) * PAGE_SIZE)) {
      return res.status(400).json({ error: "Некоректний номер сторінки" });
    }
    res.json(students.listStudents(db, page));
  });

  app.get("/api/students/search", (req, res) => {
    const name = req.query.name === undefined ? "" : req.query.name;
    if (typeof name !== "string" || name.length > 100) {
      return res.status(400).json({ error: "Некоректний пошуковий запит" });
    }
    res.json(students.findByName(db, name));
  });

  app.get("/api/students/:id/average", validateId, (req, res) => {
    if (!students.getById(db, req.studentId)) return res.status(404).json({ error: "Студента не знайдено" });
    res.json({ average: students.averageGrade(db, req.studentId) });
  });

  app.get("/api/students/:id/card", validateId, (req, res) => {
    const s = students.getById(db, req.studentId);
    if (!s) return res.status(404).send("Студента не знайдено");
    const avg = students.averageGrade(db, req.studentId);
    const averageText = avg === null ? "Немає оцінок" : String(avg);
    res
      .type("html")
      .send(
        `<h1>${escapeHtml(s.name)}</h1><p>Група: ${escapeHtml(s.group_name)}</p><p>Середній бал: ${escapeHtml(averageText)}</p>`,
      );
  });

  app.delete("/api/students/:id", requireAuth(db), requireRole("teacher"), validateId, (req, res) => {
    if (!students.deleteStudent(db, req.studentId)) return res.status(404).json({ error: "Студента не знайдено" });
    res.status(204).end();
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({
      error: status === 500 ? "Внутрішня помилка сервера" : "Некоректний запит",
    });
  });

  return app;
}

module.exports = { createApp };
