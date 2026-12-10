// /api/admin/services — staff only. GET: all transfer/tour requests. PATCH: status / note.
import { requireAdmin, json } from "./_lib/auth.mjs";
import { servicesStore, SERVICE_STATUSES } from "./_lib/services.mjs";

const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);

export default async (req) => {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;
  const store = servicesStore();

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const all = (await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })))).filter(Boolean);
    all.sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
    return json(200, { requests: all, statuses: SERVICE_STATUSES });
  }

  if (req.method === "PATCH") {
    let body;
    try { body = JSON.parse((await req.text()).slice(0, 2000)); } catch { return json(400, { error: "Неверный запрос" }); }
    const id = String(Number(body.id) || "");
    const rec = id && (await store.get(id, { type: "json" }));
    if (!rec) return json(404, { error: "Заявка не найдена" });
    const changes = [];
    if (body.status !== undefined) {
      if (!SERVICE_STATUSES.includes(body.status)) return json(400, { error: "Неверный статус" });
      if (body.status !== rec.status) { changes.push(`статус: ${rec.status} → ${body.status}`); rec.status = body.status; }
    }
    if (body.note !== undefined) {
      const note = clean(body.note, 300);
      if (note !== (rec.note || "")) { changes.push("заметка изменена"); rec.note = note; }
    }
    if (changes.length) {
      rec.history = [...(rec.history || []), { at: new Date().toISOString(), by: auth.user, action: changes.join("; ") }];
      await store.setJSON(id, rec);
    }
    return json(200, { request: rec });
  }

  return json(405, { error: "method_not_allowed" });
};

export const config = { path: "/api/admin/services" };
