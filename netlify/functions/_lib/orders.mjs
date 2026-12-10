// Orders storage (Netlify Blobs) + occupancy calculation for the шахматка and overbooking checks.
import { getStore } from "@netlify/blobs";
import config from "../../../public/rooms.json" with { type: "json" };

export const STATUSES = [
  "pending", "cash_pending", "paid", "confirmed", "checked_in", "checked_out",
  "cancelled", "cancelled_fee", "refunded", "failed", "init_failed", "demo"
];
// Statuses that take a bed/room.
const OCCUPYING = new Set(["cash_pending", "paid", "confirmed", "checked_in", "checked_out"]);
const PENDING_HOLD_MS = 30 * 60e3; // unpaid online orders hold the place for 30 minutes

export const ordersStore = () => getStore("orders");
export const rooms = config.rooms;

export async function listOrders() {
  const store = ordersStore();
  const { blobs } = await store.list();
  const all = await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })));
  return all.filter(Boolean);
}

export function occupies(o, now = Date.now()) {
  if (OCCUPYING.has(o.status)) return true;
  return o.status === "pending" && now - Date.parse(o.createdAt) < PENDING_HOLD_MS;
}

function units(o) {
  const room = rooms.find(r => r.id === o.roomId);
  return room && room.perRoom ? 1 : o.guests;
}

function* days(checkIn, checkOut) {
  for (let d = new Date(checkIn + "T00:00:00Z"); d < new Date(checkOut + "T00:00:00Z"); d = new Date(+d + 864e5)) {
    yield d.toISOString().slice(0, 10);
  }
}

// { "dorm6": { "2026-11-20": 3, ... }, ... } — beds/rooms taken per night
export function occupancy(orders, excludeId) {
  const occ = Object.fromEntries(rooms.map(r => [r.id, {}]));
  for (const o of orders) {
    if (o.orderId === excludeId || !occupies(o) || !occ[o.roomId]) continue;
    for (const day of days(o.checkIn, o.checkOut)) {
      occ[o.roomId][day] = (occ[o.roomId][day] || 0) + units(o);
    }
  }
  return occ;
}

// Returns true if the booking fits into free capacity on every night.
export function fits(orders, b, excludeId) {
  const room = rooms.find(r => r.id === b.roomId);
  if (!room) return false;
  const occ = occupancy(orders, excludeId)[room.id];
  const need = room.perRoom ? 1 : b.guests;
  for (const day of days(b.checkIn, b.checkOut)) {
    if ((occ[day] || 0) + need > room.capacity) return false;
  }
  return true;
}

// ---------- confirmation rule ----------
// A booking must be confirmed by the guest (staff ticks it in the admin)
// at least `confirmHoursBefore` hours before check-in, otherwise it is cancelled.
const [CI_H, CI_M] = (config.checkInTime || "14:00").split(":").map(Number);
const TZ = config.timezoneOffsetHours ?? 4;

export function checkInAt(o) {
  return Date.parse(o.checkIn + "T00:00:00Z") + ((CI_H - TZ) * 60 + CI_M) * 60e3;
}

export function confirmDeadline(o) {
  return checkInAt(o) - (config.confirmHoursBefore ?? 24) * 3600e3;
}

// A booking made after the deadline has nothing left to confirm.
export function needsConfirmation(o, now = Date.now()) {
  return now < confirmDeadline(o);
}

export function cardPenalty(o) {
  const room = rooms.find(r => r.id === o.roomId);
  if (!room) return 0;
  const units = room.perRoom ? 1 : o.guests;
  const fee = room.pricePerNight * units * (config.cardPenaltyNights ?? 1);
  return Math.min(fee, o.paidAmount || 0);
}
