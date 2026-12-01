const { createApp } = require("./app");
const { createDb } = require("./db");
const { PORT } = require("./config");
const seed = require("../fixtures/seed.json");

const login = process.env.BOOTSTRAP_LOGIN;
const password = process.env.BOOTSTRAP_PASSWORD;
if (!login || !password) {
  throw new Error("BOOTSTRAP_LOGIN and BOOTSTRAP_PASSWORD must be configured");
}

const data = {
  ...seed,
  users: [{ login, password, role: "teacher" }],
};
const app = createApp(createDb(data));
app.listen(PORT, () => console.log(`Журнал запущено: http://localhost:${PORT}`));
