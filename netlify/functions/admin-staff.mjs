// /api/admin/staff — owners only.
//   GET    → list of staff (no password hashes or 2FA secrets)
//   POST   → add a staff member {login, name, role, password} → returns 2FA secret once
//   PATCH  → {login, role?, name?, active?, password?, reset2fa?}
import {
  requireAdmin, json, staffStore, listStaff, getUser, hashPassword, passwordProblem,
  newTotpSecret, otpauthUrl, ROLES, LOGIN_RE
} from "./_lib/auth.mjs";

const cleanName = (s) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);
const pub = ({ hash, totp, ...rest }) => ({ ...rest, has2fa: !!totp });

async function activeOwners(exceptLogin) {
  return (await listStaff()).filter(u => u.role === "owner" && u.active !== false && u.login !== exceptLogin).length;
}

export default async (req) => {
  const auth = await requireAdmin(req, ["owner"]);
  if (auth.response) return auth.response;
  const store = staffStore();

  if (req.method === "GET") return json(200, { staff: (await listStaff()).map(pub), roles: ROLES, me: auth.user });

  let body;
  try { body = JSON.parse((await req.text()).slice(0, 2000)); } catch { return json(400, { error: "Неверный запрос" }); }
  const login = String(body.login || "").trim().toLowerCase();

  if (req.method === "POST") {
    if (!LOGIN_RE.test(login)) return json(400, { error: "Логин: 3–40 латинских букв, цифр, . _ -" });
    if (await getUser(login) || await store.get(login)) return json(409, { error: "Такой логин уже есть" });
    if (!ROLES.includes(body.role)) return json(400, { error: "Выберите роль" });
    const pp = passwordProblem(body.password);
    if (pp) return json(400, { error: pp });
    const totp = newTotpSecret();
    const rec = {
      login, name: cleanName(body.name) || login, role: body.role, hash: hashPassword(body.password), totp,
      active: true, sv: 1, createdAt: new Date().toISOString(), createdBy: auth.user
    };
    await store.setJSON(login, rec);
    return json(201, { staff: pub(rec), totp, otpauth: otpauthUrl(login, totp) });
  }

  if (req.method === "PATCH") {
    const rec = await store.get(login, { type: "json" });
    if (!rec) return json(404, { error: "Сотрудник не найден (владельцев из настроек Netlify здесь менять нельзя)" });
    const self = login === auth.user;
    let extra = {};

    if (body.role !== undefined) {
      if (!ROLES.includes(body.role)) return json(400, { error: "Неверная роль" });
      if (rec.role === "owner" && body.role !== "owner" && (await activeOwners(login)) === 0)
        return json(400, { error: "Нельзя убрать последнего владельца" });
      rec.role = body.role;
    }
    if (body.name !== undefined) rec.name = cleanName(body.name) || rec.name;
    if (body.active !== undefined) {
      if (self && body.active === false) return json(400, { error: "Нельзя отключить самого себя" });
      if (body.active === false && rec.role === "owner" && (await activeOwners(login)) === 0)
        return json(400, { error: "Нельзя отключить последнего владельца" });
      rec.active = body.active === true;
    }
    if (body.password !== undefined) {
      const pp = passwordProblem(body.password);
      if (pp) return json(400, { error: pp });
      rec.hash = hashPassword(body.password);
      rec.sv = (rec.sv || 0) + 1;                 // old sessions of this user stop working
    }
    if (body.reset2fa === true) {
      rec.totp = newTotpSecret();
      rec.sv = (rec.sv || 0) + 1;
      extra = { totp: rec.totp, otpauth: otpauthUrl(login, rec.totp) };
    }
    rec.updatedAt = new Date().toISOString();
    rec.updatedBy = auth.user;
    await store.setJSON(login, rec);
    return json(200, { staff: pub(rec), ...extra });
  }

  return json(405, { error: "method_not_allowed" });
};

export const config = { path: "/api/admin/staff" };
