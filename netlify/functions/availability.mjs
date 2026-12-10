// GET /api/availability — public: how many beds/rooms are free per day.
// Returns ONLY numbers (no names, no booking details).
import { listOrders, occupancy, rooms } from "./_lib/orders.mjs";

const DAYS = 120;
let cache = { at: 0, body: null };

export default async (req) => {
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405 });

  // Small in-memory cache so many visitors don't read the whole bookings store each time.
  if (!cache.body || Date.now() - cache.at > 30e3) {
    const occ = occupancy(await listOrders());
    const start = Date.parse(new Date().toISOString().slice(0, 10) + "T00:00:00Z") - 864e5; // from yesterday (time zones)
    const days = Array.from({ length: DAYS }, (_, i) => new Date(start + i * 864e5).toISOString().slice(0, 10));
    const result = {};
    for (const r of rooms) {
      result[r.id] = { capacity: r.capacity, perRoom: !!r.perRoom, free: days.map(d => Math.max(0, r.capacity - ((occ[r.id] || {})[d] || 0))) };
    }
    cache = { at: Date.now(), body: JSON.stringify({ from: days[0], days: DAYS, rooms: result }) };
  }

  return new Response(cache.body, {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30" }
  });
};

export const config = { path: "/api/availability" };
