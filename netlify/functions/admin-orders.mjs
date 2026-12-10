// /api/admin/orders — staff only.
//   GET    → all bookings + rooms + occupancy (for the шахматка)
//   POST   → add a manual booking (phone, walk-in, other)
//   PATCH  → change status / note / paid amount of a booking
// Every change is written to the booking's history with the staff login.
import { requireAdmin, json } from "./_lib/auth.mjs";
import { mailGuest, newConfirmToken } from "./_lib/guest-mail.mjs";
import { listOrders, occupancy, fits, ordersStore, rooms, STATUSES, confirmDeadline, needsConfirmation } from "./_lib/orders.mjs";

const pub = ({ confirmToken, ...rest }) => rest; // tokens never leave the server
const SOURCES = ["site", "phone", "walk_in", "other"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
// Names of each guest (one per bed). Cleaned, limited to the number of guests.
const cleanNames = (arr, guests) =>
  (Array.isArray(arr) ? arr : []).slice(0, guests).map(n => clean(n, 80));
const int = (v) => (Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v) : null);

async function readJson(req) {
  const raw = await req.text();
  if (raw.length > 5000) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function validateManual(b) {
  const room = rooms.find(r => r.id === b.roomId);
  if (!room) return "Неизвестный номер";
  if (!DATE_RE.test(b.checkIn) || !DATE_RE.test(b.checkOut) || b.checkOut <= b.checkIn) return "Проверьте даты";
  const nights = Math.round((Date.parse(b.checkOut) - Date.parse(b.checkIn)) / 864e5);
  if (nights > 365) return "Слишком длинная бронь";
  const guests = int(b.guests);
  if (!guests || guests > room.maxGuests) return "Проверьте число гостей";
  if (clean(b.name, 80).length < 2) return "Укажите имя гостя";
  if (!SOURCES.includes(b.source)) return "Укажите источник";
  if (!["card", "cash"].includes(b.paymentMethod)) return "Укажите способ оплаты";
  if (int(b.total) === null || int(b.paidAmount ?? 0) === null) return "Проверьте суммы";
  return null;
}

export default async (req) => {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;
  const by = auth.user;
  const store = ordersStore();

  if (req.method === "GET") {
    const orders = await listOrders();
    orders.sort((a, b) => (a.checkIn < b.checkIn ? -1 : 1));
    for (const o of orders) { o.confirmDeadline = confirmDeadline(o); delete o.confirmToken; }
    return json(200, {
      orders,
      rooms: rooms.map(r => ({ id: r.id, name: r.adminName || r.name.ru, capacity: r.capacity, perRoom: !!r.perRoom, maxGuests: r.maxGuests, rooms: r.rooms || 1, bedsPerRoom: r.bedsPerRoom || r.capacity })),
      occupancy: occupancy(orders),
      statuses: STATUSES,
      sources: SOURCES
    });
  }

  const body = await readJson(req);
  if (!body) return json(400, { error: "Неверный запрос" });

  if (req.method === "POST") {
    const err = validateManual(body);
    if (err) return json(400, { error: err });
    const room = rooms.find(r => r.id === body.roomId);
    const all = await listOrders();
    const b = { roomId: room.id, checkIn: body.checkIn, checkOut: body.checkOut, guests: int(body.guests) };
    if (!body.force && !fits(all, b)) {
      return json(409, { error: "На эти даты нет свободных мест. Отметьте «всё равно добавить», если уверены." });
    }
    const now = Date.now();
    const orderId = 900000000 + (now % 1e8);
    const order = {
      orderId,
      ...b,
      roomName: room.name.en,
      nights: Math.round((Date.parse(b.checkOut) - Date.parse(b.checkIn)) / 864e5),
      name: clean(body.name, 80),
      guestNames: cleanNames(body.guestNames, int(body.guests)),
      phone: clean(body.phone, 25),
      email: clean(body.email, 120),
      source: body.source,
      paymentMethod: body.paymentMethod,
      total: int(body.total),
      paidAmount: int(body.paidAmount ?? 0),
      currency: "AMD",
      note: clean(body.note, 500),
      status: "confirmed",
      guestConfirmed: body.guestConfirmed === true || !needsConfirmation(b, now),
      confirmToken: newConfirmToken(),
      lang: ["en", "ru", "hy"].includes(body.lang) ? body.lang : "ru",
      createdAt: new Date(now).toISOString(),
      history: [{ at: new Date(now).toISOString(), by, action: "создана вручную" }]
    };
    // Guest with email and not yet confirmed → gets an email with the confirm button.
    const saved = order.email && !order.guestConfirmed ? await mailGuest(order, "created", now) : order;
    await store.setJSON(String(orderId), saved);
    return json(201, { order: pub(saved) });
  }

  if (req.method === "PATCH") {
    const id = String(int(body.orderId) ?? "");
    const order = id && (await store.get(id, { type: "json" }));
    if (!order) return json(404, { error: "Бронь не найдена" });

    const changes = [];
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) return json(400, { error: "Неверный статус" });
      if (body.status !== order.status) { changes.push(`статус: ${order.status} → ${body.status}`); order.status = body.status; }
    }
    if (body.note !== undefined) {
      const note = clean(body.note, 500);
      if (note !== (order.note || "")) { changes.push("заметка изменена"); order.note = note; }
    }
    if (body.guestConfirmed !== undefined) {
      const v = body.guestConfirmed === true;
      if (v !== !!order.guestConfirmed) { changes.push(v ? "гость подтвердил бронь" : "подтверждение снято"); order.guestConfirmed = v; }
    }
    if (body.guestNames !== undefined) {
      const names = cleanNames(body.guestNames, order.guests);
      if (JSON.stringify(names) !== JSON.stringify(order.guestNames || [])) { changes.push("имена гостей изменены"); order.guestNames = names; }
    }
    if (body.paymentMethod !== undefined) {
      if (!["card", "cash"].includes(body.paymentMethod)) return json(400, { error: "Неверный способ оплаты" });
      if (body.paymentMethod !== order.paymentMethod) { changes.push(`оплата: ${order.paymentMethod || "—"} → ${body.paymentMethod}`); order.paymentMethod = body.paymentMethod; }
    }
    if (body.paidAmount !== undefined) {
      const p = int(body.paidAmount);
      if (p === null) return json(400, { error: "Неверная сумма" });
      if (p !== (order.paidAmount || 0)) { changes.push(`оплачено: ${order.paidAmount || 0} → ${p}`); order.paidAmount = p; }
    }
    if (!changes.length) return json(200, { order: pub(order) });
    order.history = [...(order.history || []), { at: new Date().toISOString(), by, action: changes.join("; ") }];
    await store.setJSON(id, order);
    return json(200, { order: pub(order) });
  }

  return json(405, { error: "method_not_allowed" });
};

export const config = { path: "/api/admin/orders" };
