// GET  /api/admin/setup → { needed, enabled }   (is there no owner yet?)
// POST /api/admin/setup → create the first owner with env SETUP_CODE (works only once)
import { setup } from "./_lib/auth.mjs";
export default (req, context) => setup(req, context);
export const config = { path: "/api/admin/setup" };
