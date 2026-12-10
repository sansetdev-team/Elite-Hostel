// GET /api/admin/reports?from=YYYY-MM-DD&to=YYYY-MM-DD — owners only.
// Money and occupancy for a period. Bookings are counted by CHECK-IN date in the period;
// occupancy is counted per night inside the period.
import { requireAdmin, json } from "./_lib/auth.mjs";
import { listOrders, rooms } from "./_lib/orders.mjs";
import { servicesStore } from "./_lib/services.mjs";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 864e5;
const ms = (d) => Date.parse(d + "T00:00:00Z");
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const IGNORE = new Set(["demo", "failed", "init_failed", "pending"]);
const LIVE = new Set(["cash_pending", "paid", "confirmed", "checked_in", "checked_out"]);
const units = (o) => { const r = rooms.find(x => x.id === o.roomId); return r && r.perRoom ? 1 : o.guests; };

export default async (req) => {
  const auth = await requireAdmin(req, ["owner"]);
  if (auth.response) return auth.response;

  const q = new URL(req.url).searchParams;
  const from = q.get("from"), to = q.get("to");
  if (!DATE_RE.test(from || "") || !DATE_RE.test(to || "") || to < from) return json(400, { error: "Проверьте даты" });
  const days = Math.round((ms(to) - ms(from)) / DAY) + 1;
  if (days > 400) return json(400, { error: "Период не больше 400 дней" });

  const all = (await listOrders()).filter(o => !IGNORE.has(o.status));
  const inPeriod = all.filter(o => o.checkIn >= from && o.checkIn <= to);

  // ---- money (by check-in date) ----
  const money = { received: 0, cash: 0, card: 0, expected: 0, debts: 0, penalties: 0, refundsDue: 0 };
  for (const o of inPeriod) {
    if (o.status === "refunded") continue;
    if (o.status === "cancelled_fee") {
      money.penalties += o.penalty || 0;
      money.refundsDue += o.refundDue || 0;
      money.received += o.penalty || 0;
      money.card += o.penalty || 0;
      continue;
    }
    if (o.status === "cancelled") continue;
    const paid = o.paidAmount || 0;
    money.received += paid;
    money[o.paymentMethod === "cash" ? "cash" : "card"] += paid;
    money.expected += o.total || 0;
    money.debts += Math.max(0, (o.total || 0) - paid);
  }

  // ---- occupancy (per night inside the period) ----
  const capacity = rooms.reduce((s, r) => s + r.capacity, 0);
  const daily = Array.from({ length: days }, (_, i) => ({ date: iso(ms(from) + i * DAY), beds: 0, checkIns: 0, checkOuts: 0 }));
  const byRoom = Object.fromEntries(rooms.map(r => [r.id, { id: r.id, name: r.adminName || r.name.ru, capacity: r.capacity, bookings: 0, bedNights: 0, revenue: 0 }]));
  for (const o of all) {
    if (!LIVE.has(o.status)) continue;
    const u = units(o);
    for (let t = Math.max(ms(o.checkIn), ms(from)); t < Math.min(ms(o.checkOut), ms(to) + DAY); t += DAY) {
      const d = daily[Math.round((t - ms(from)) / DAY)];
      d.beds += u;
      if (byRoom[o.roomId]) byRoom[o.roomId].bedNights += u;
    }
    const ci = daily.find(d => d.date === o.checkIn); if (ci) ci.checkIns++;
    const co = daily.find(d => d.date === o.checkOut); if (co) co.checkOuts++;
  }
  for (const o of inPeriod) {
    if (!LIVE.has(o.status) || !byRoom[o.roomId]) continue;
    byRoom[o.roomId].bookings++;
    byRoom[o.roomId].revenue += o.total || 0;
  }
  const bedNights = daily.reduce((s, d) => s + d.beds, 0);
  const occupancy = capacity ? Math.round((bedNights / (capacity * days)) * 1000) / 10 : 0;
  const liveInPeriod = inPeriod.filter(o => LIVE.has(o.status));
  const soldNights = liveInPeriod.reduce((s, o) => s + units(o) * o.nights, 0);
  const avgPrice = soldNights ? Math.round(liveInPeriod.reduce((s, o) => s + (o.total || 0), 0) / soldNights) : 0;

  // ---- counts ----
  const counts = {
    bookings: liveInPeriod.length,
    guests: liveInPeriod.reduce((s, o) => s + o.guests, 0),
    cancelled: inPeriod.filter(o => o.status === "cancelled" || o.status === "cancelled_fee").length,
    autoCancelled: inPeriod.filter(o => (o.history || []).some(h => h.by === "система" && /авто-отмена/.test(h.action))).length,
    bySource: {}
  };
  for (const o of liveInPeriod) counts.bySource[o.source || "site"] = (counts.bySource[o.source || "site"] || 0) + 1;

  // ---- transfers & tours ----
  const sStore = servicesStore();
  const { blobs } = await sStore.list();
  const svc = (await Promise.all(blobs.map(b => sStore.get(b.key, { type: "json" })))).filter(r => r && r.date >= from && r.date <= to);
  const services = {
    transfers: svc.filter(r => r.type === "transfer" && r.status !== "cancelled").length,
    tours: svc.filter(r => r.type === "tour" && r.status !== "cancelled").length,
    doneSum: svc.filter(r => r.status === "done").reduce((s, r) => s + (r.total || 0), 0)
  };

  const rows = inPeriod.sort((a, b) => a.checkIn.localeCompare(b.checkIn)).map(o => ({
    id: o.orderId, checkIn: o.checkIn, checkOut: o.checkOut, nights: o.nights, room: (rooms.find(r => r.id === o.roomId) || {}).name?.ru || o.roomId,
    guests: o.guests, name: o.name, phone: o.phone, source: o.source || "site", method: o.paymentMethod || "card",
    status: o.status, total: o.total || 0, paid: o.paidAmount || 0, penalty: o.penalty || 0
  }));

  return json(200, { from, to, days, capacity, money, occupancy, bedNights, avgPrice, counts, services,
    byRoom: Object.values(byRoom), daily, rows });
};

export const config = { path: "/api/admin/reports" };
