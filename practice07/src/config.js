const crypto = require("node:crypto");

const TOKEN_SECRET =
  process.env.TOKEN_SECRET ||
  (process.env.NODE_ENV === "test" ? crypto.randomBytes(32).toString("hex") : null);

if (!TOKEN_SECRET || Buffer.byteLength(TOKEN_SECRET, "utf8") < 32) {
  throw new Error("TOKEN_SECRET must be configured with at least 32 bytes");
}

module.exports = {
  PORT: 3000,
  PAGE_SIZE: 5,
  TOKEN_SECRET,
};
