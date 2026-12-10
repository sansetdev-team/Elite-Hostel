import { login } from "./_lib/auth.mjs";
export default (req, context) => login(req, context);
export const config = { path: "/api/admin/login" };
