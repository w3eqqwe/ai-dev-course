const crypto = require("node:crypto");
const { TOKEN_SECRET } = require("./config");

function hashPassword(password) {
  if (typeof password !== "string") {
    throw new TypeError("Password must be a string");
  }

  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return `scrypt$16384$8$1$${salt.toString("hex")}$${hash.toString("hex")}`;
}

function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;

  const [, n, r, p, saltHex, hashHex] = parts;
  if (n !== "16384" || r !== "8" || p !== "1" || !/^[a-f0-9]{32}$/i.test(saltHex) || !/^[a-f0-9]{128}$/i.test(hashHex)) {
    return false;
  }

  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expected.length, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return crypto.timingSafeEqual(actual, expected);
}

function sign(payload) {
  return crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("hex");
}

function createToken(login, role) {
  const payload = Buffer.from(
    JSON.stringify({
      login,
      role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60,
    }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
  const parts = String(token).split(".");
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  if (!/^[a-f0-9]{64}$/i.test(signature)) return null;
  const expected = Buffer.from(sign(payload), "hex");
  const actual = Buffer.from(signature, "hex");
  if (!crypto.timingSafeEqual(actual, expected)) return null;

  let claims;
  try {
    claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    !claims ||
    typeof claims.login !== "string" ||
    typeof claims.role !== "string" ||
    !Number.isSafeInteger(claims.exp) ||
    claims.exp <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }
  return { login: claims.login, role: claims.role };
}

function requireAuth(db) {
  return (req, res, next) => {
    const header = req.get("Authorization") || "";
    const match = header.trim().match(/^Bearer\s+(\S+)$/i);
    const tokenUser = match && verifyToken(match[1]);
    if (!tokenUser) return res.status(401).json({ error: "Потрібна автентифікація" });

    const user = db.prepare("SELECT login, role FROM users WHERE login = ?").get(tokenUser.login);
    if (!user || user.role !== tokenUser.role) {
      return res.status(401).json({ error: "Потрібна автентифікація" });
    }

    req.user = user;
    next();
  };
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: "Недостатньо прав" });
    }
    next();
  };
}

function login(db, loginName, password) {
  if (typeof loginName !== "string" || typeof password !== "string") return null;
  const user = db.prepare("SELECT login, password_hash, role FROM users WHERE login = ?").get(loginName);
  if (!user || !verifyPassword(password, user.password_hash)) return null;
  return createToken(user.login, user.role);
}

module.exports = { hashPassword, verifyPassword, createToken, verifyToken, requireAuth, requireRole, login };
