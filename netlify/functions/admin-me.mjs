import { currentUser, json } from "./_lib/auth.mjs";
export default async (req) => {
  const me = await currentUser(req);
  return me ? json(200, { user: me.login, name: me.name, role: me.role }) : json(401, { error: "unauthorized" });
};
export const config = { path: "/api/admin/me" };
