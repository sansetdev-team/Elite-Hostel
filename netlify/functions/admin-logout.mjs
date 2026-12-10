import { logout, sameOrigin, json } from "./_lib/auth.mjs";
export default (req) => (req.method === "POST" && sameOrigin(req) ? logout() : json(403, { error: "forbidden" }));
export const config = { path: "/api/admin/logout" };
