// POST /api/confirm  {id, t} — the guest presses "Confirm my booking" from the email.
// GET is not accepted on purpose: email security scanners open links automatically,
// so confirmation needs a real button press on the page.
import { timingSafeEqual } from "node:crypto";
import { ordersStore, needsConfirmation } from "./_lib/orders.mjs";
import { notify, bookingText } from "./_lib/telegram.mjs";

const WAITING = new Set(["cash_pending", "paid", "confirmed"]);
const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});

function sameToken(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { result: "error" });
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  if (origin && host && new URL(origin).host !== host) return json(403, { result: "error" });

  let body;
  try { body = JSON.parse((await req.text()).slice(0, 500)); } catch { return json(400, { result: "error" }); }
  const id = String(body.id || "");
  if (!/^\d{1,12}$/.test(id)) return json(400, { result: "invalid" });

  const store = ordersStore();
  const o = await store.get(id, { type: "json" });
  // Same answer for "no such booking" and "wrong token" — reveals nothing.
  if (!o || !sameToken(o.confirmToken, body.t)) return json(404, { result: "invalid" });

  if (o.guestConfirmed && WAITING.has(o.status)) return json(200, { result: "already", checkIn: o.checkIn });
  if (!WAITING.has(o.status)) return json(409, { result: "cancelled" });
  if (!needsConfirmation(o)) return json(409, { result: "late" });

  const updated = {
    ...o,
    guestConfirmed: true,
    history: [...(o.history || []), { at: new Date().toISOString(), by: "гость", action: "подтвердил бронь по ссылке из письма" }]
  };
  await store.setJSON(id, updated);
  await notify(bookingText(updated, "✅ Гость подтвердил бронь"));
  return json(200, { result: "confirmed", checkIn: o.checkIn });
};

export const config = { path: "/api/confirm" };
