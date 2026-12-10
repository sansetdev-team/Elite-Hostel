// Admin authentication & roles.
//   • password (scrypt hash) + TOTP 2FA code (Google Authenticator)
//   • login rate limiting (5 failures → 15 min lock, by IP and by login)
//   • signed HttpOnly session cookie, checked against the staff list on EVERY request
//     (so a disabled user or a changed role takes effect immediately)
//
// Where users live:
//   1. Netlify Blobs store "staff"  — managed in the admin panel (tab «Сотрудники»)
//   2. env ADMIN_USERS (optional)   — emergency owners: {"sasha":{"hash":"scrypt$...","totp":"..."}}
//
// First run: set env SETUP_CODE in Netlify, open /admin, create the first owner with that code.
// SESSION_SECRET (env) is optional — if missing, a random one is generated once and kept in Blobs.
import { scryptSync, timingSafeEqual, createHmac, createHash, randomBytes } from "node:crypto";
import { getStore } from "@netlify/blobs";

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";
const COOKIE = "__Host-admin";
const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60e3;

export const ROLES = ["owner", "admin"];
// older role names (from earlier versions) are treated as "admin"
const normRole = (r) => (r === "owner" ? "owner" : "admin");
export const LOGIN_RE = /^[a-z0-9_.-]{3,40}$/;

export const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers }
  });

export const staffStore = () => getStore("staff");

function envUsers() {
  try { return JSON.parse(env("ADMIN_USERS") || "{}"); } catch { return {}; }
}

// Returns { login, name, role, hash, totp, source } or null (unknown / disabled).
export async function getUser(login) {
  if (!login) return null;
  const e = envUsers()[login];
  if (e) return { login, name: e.name || login, role: "owner", hash: e.hash, totp: e.totp, source: "env" };
  const s = await staffStore().get(login, { type: "json" });
  if (s && s.active !== false) return { ...s, role: normRole(s.role), source: "store" };
  return null;
}

export async function listStaff() {
  const store = staffStore();
  const { blobs } = await store.list();
  const all = (await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })))).filter(Boolean);
  const fromEnv = Object.keys(envUsers()).map(login => ({ login, name: login, role: "owner", active: true, source: "env" }));
  return [...fromEnv, ...all.map(u => ({ ...u, role: normRole(u.role), source: "store" }))];
}

export async function anyUsers() {
  if (Object.keys(envUsers()).length) return true;
  const { blobs } = await staffStore().list();
  return blobs.length > 0;
}

// ---------- password ----------
export function hashPassword(password) {
  const salt = randomBytes(16);
  const N = 16384, r = 8, p = 1;
  const hash = scryptSync(password, salt, 32, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || "").split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, N, r, p, salt, hash] = parts;
  const expected = Buffer.from(hash, "base64");
  const got = scryptSync(String(password), Buffer.from(salt, "base64"), expected.length, { N: +N, r: +r, p: +p });
  return timingSafeEqual(got, expected);
}

export function passwordProblem(pw) {
  pw = String(pw || "");
  if (pw.length < 10) return "Пароль должен быть не короче 10 символов";
  if (pw.length > 200) return "Слишком длинный пароль";
  if (!/[a-zа-яё]/i.test(pw) || !/\d/.test(pw)) return "В пароле должны быть буквы и цифры";
  return null;
}

// ---------- TOTP (Google Authenticator etc.) ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(s) {
  let bits = "";
  for (const c of s.replace(/=+$/, "").toUpperCase()) {
    const v = B32.indexOf(c);
    if (v < 0) continue;
    bits += v.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function newTotpSecret() {
  let bits = "";
  for (const b of randomBytes(20)) bits += b.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];
  return out;
}

export function otpauthUrl(login, secret) {
  return `otpauth://totp/${encodeURIComponent("Elite Hostel:" + login)}?secret=${secret}&issuer=${encodeURIComponent("Elite Hostel")}`;
}

export function totpCode(secret, step) {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", base32Decode(secret)).update(buf).digest();
  const off = h[h.length - 1] & 0xf;
  const n = (h.readUInt32BE(off) & 0x7fffffff) % 1e6;
  return String(n).padStart(6, "0");
}

function verifyTotp(secret, code) {
  if (!/^\d{6}$/.test(String(code || ""))) return false;
  const step = Math.floor(Date.now() / 30000);
  return [-1, 0, 1].some(d => timingSafeEqual(Buffer.from(totpCode(secret, step + d)), Buffer.from(String(code))));
}

// ---------- session ----------
let cachedSecret = null;
async function sessionSecret() {
  if (env("SESSION_SECRET").length >= 32) return env("SESSION_SECRET");
  if (cachedSecret) return cachedSecret;
  const cfg = getStore("config");
  let s = await cfg.get("sessionSecret");
  if (!s) { s = randomBytes(48).toString("base64url"); await cfg.set("sessionSecret", s); }
  cachedSecret = s;
  return s;
}

async function sign(payload) {
  const secret = await sessionSecret();
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

async function unsign(token) {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", await sessionSecret()).update(body).digest("base64url");
  const a = Buffer.from(mac), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!p.exp || Date.now() > p.exp) return null;
    return p;
  } catch { return null; }
}

function cookieValue(req, name) {
  const c = req.headers.get("cookie") || "";
  for (const part of c.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (part.slice(0, i) === name) return part.slice(i + 1);
  }
  return "";
}

const sessionCookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

// ---------- request guards ----------
// Blocks cross-site requests: same-origin check + a custom header that HTML forms can't send.
export function sameOrigin(req) {
  if (req.method === "GET") return true;
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return false;
  return req.headers.get("x-admin-request") === "1";
}

// → { login, name, role } or null
export async function currentUser(req) {
  const s = await unsign(cookieValue(req, COOKIE));
  if (!s) return null;
  const u = await getUser(s.u);
  if (!u) return null;                          // removed or disabled → session dead
  if (u.source === "store" && (u.sv || 0) !== (s.sv || 0)) return null; // password/2FA reset → old sessions dead
  return { login: u.login, name: u.name, role: u.role };
}

// Use at the top of every admin endpoint. roles = allowed roles (default: everyone logged in).
export async function requireAdmin(req, roles = ROLES) {
  if (!sameOrigin(req)) return { response: json(403, { error: "forbidden" }) };
  const user = await currentUser(req);
  if (!user) return { response: json(401, { error: "unauthorized" }) };
  if (!roles.includes(user.role)) return { response: json(403, { error: "Недостаточно прав" }) };
  return { user: user.login, me: user };
}

// ---------- login ----------
async function limiter(context, extraKey) {
  const attempts = getStore("login-attempts");
  const keys = ["ip-" + createHash("sha256").update(context.ip || "?").digest("hex").slice(0, 32)];
  if (extraKey) keys.push("u-" + createHash("sha256").update(extraKey).digest("hex").slice(0, 32));
  const now = Date.now();
  const lists = await Promise.all(keys.map(async k => ((await attempts.get(k, { type: "json" })) || []).filter(t => now - t < LOCK_MS)));
  return {
    locked: lists.some(l => l.length >= MAX_FAILS),
    fail: () => Promise.all(keys.map((k, i) => attempts.setJSON(k, [...lists[i], now]))),
    reset: () => Promise.all(keys.map(k => attempts.delete(k)))
  };
}

const DUMMY_HASH = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

export async function login(req, context) {
  if (req.method !== "POST" || !sameOrigin(req)) return json(403, { error: "forbidden" });
  let body;
  try { body = JSON.parse((await req.text()).slice(0, 2000)); } catch { return json(400, { error: "bad_json" }); }
  const loginName = String(body.login || "").trim().toLowerCase().slice(0, 40);

  const lim = await limiter(context, loginName);
  if (lim.locked) return json(429, { error: "locked", minutes: 15 });

  const u = await getUser(loginName);
  // Run scrypt even for unknown users so response time doesn't reveal which logins exist.
  const passOk = verifyPassword(body.password, u ? u.hash : DUMMY_HASH);
  // The 6-digit code is always required: an account without a 2FA key cannot log in.
  const codeOk = !!(u && u.totp && verifyTotp(u.totp, body.code));
  if (!u || !passOk || !codeOk) {
    await lim.fail();
    return json(401, { error: "invalid_credentials" });
  }
  await lim.reset();
  const token = await sign({ u: u.login, sv: u.sv || 0, exp: Date.now() + SESSION_HOURS * 3600e3 });
  return json(200, { user: u.login, name: u.name, role: u.role }, { "Set-Cookie": sessionCookie(token, SESSION_HOURS * 3600) });
}

export function logout() {
  return json(200, { ok: true }, { "Set-Cookie": sessionCookie("", 0) });
}

// ---------- first-run setup (create the first owner with SETUP_CODE) ----------
export async function setup(req, context) {
  if (req.method === "GET") {
    return json(200, { needed: !(await anyUsers()), enabled: !!env("SETUP_CODE") });
  }
  if (req.method !== "POST" || !sameOrigin(req)) return json(403, { error: "forbidden" });
  if (await anyUsers()) return json(409, { error: "Владелец уже создан" });
  const code = env("SETUP_CODE");
  if (code.length < 8) return json(400, { error: "Задайте SETUP_CODE (минимум 8 символов) в настройках Netlify" });

  const lim = await limiter(context, "setup");
  if (lim.locked) return json(429, { error: "locked", minutes: 15 });
  let body;
  try { body = JSON.parse((await req.text()).slice(0, 2000)); } catch { return json(400, { error: "bad_json" }); }
  const a = Buffer.from(String(body.code || "")), b = Buffer.from(code);
  if (a.length !== b.length || !timingSafeEqual(a, b)) { await lim.fail(); return json(401, { error: "Неверный код установки" }); }

  const loginName = String(body.login || "").trim().toLowerCase();
  if (!LOGIN_RE.test(loginName)) return json(400, { error: "Логин: 3–40 латинских букв, цифр, . _ -" });
  const pp = passwordProblem(body.password);
  if (pp) return json(400, { error: pp });
  const totp = newTotpSecret();
  const name = String(body.name || loginName).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60) || loginName;
  await staffStore().setJSON(loginName, {
    login: loginName, name, role: "owner", hash: hashPassword(body.password), totp, active: true, sv: 1,
    createdAt: new Date().toISOString(), createdBy: "setup"
  });
  await lim.reset();
  return json(201, { login: loginName, totp, otpauth: otpauthUrl(loginName, totp) });
}
