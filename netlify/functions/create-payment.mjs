// POST /api/create-payment
// Validates the booking, recalculates the price on the server, stores the order
// and returns the bank's payment page URL.
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import { validateBooking } from "./_lib/booking.mjs";
import { initPayment, isDemo } from "./_lib/payment.mjs";
import { notify, bookingText } from "./_lib/telegram.mjs";
import { listOrders, fits, needsConfirmation } from "./_lib/orders.mjs";
import { mailGuest, newConfirmToken } from "./_lib/guest-mail.mjs";
import { transferFromBooking } from "./_lib/transfer.mjs";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });

const RATE_LIMIT = 5;            // max booking attempts…
const RATE_WINDOW_MS = 10 * 60e3; // …per 10 minutes per IP

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  // Only accept requests coming from our own site (basic CSRF protection).
  const siteUrl = Netlify.env.get("URL") || context.site?.url || "";
  const origin = req.headers.get("origin") || "";
  if (siteUrl && origin && new URL(siteUrl).host !== new URL(origin).host) {
    return json(403, { error: "forbidden" });
  }

  // Reject oversized bodies.
  const raw = await req.text();
  if (raw.length > 4000) return json(413, { error: "too_large" });
  let input;
  try { input = JSON.parse(raw); } catch { return json(400, { error: "bad_json" }); }

  // Honeypot: real people leave this hidden field empty.
  if (input.website) return json(400, { error: "bad_request" });

  // Rate limit per IP (IP is stored only as a hash).
  const ipHash = createHash("sha256").update(context.ip || "unknown").digest("hex").slice(0, 32);
  const limits = getStore("ratelimit");
  const now = Date.now();
  const hits = ((await limits.get(ipHash, { type: "json" })) || []).filter(t => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) return json(429, { error: "too_many_requests" });
  hits.push(now);
  await limits.setJSON(ipHash, hits);

  const { booking, error } = validateBooking(input);
  if (error) return json(400, { error });

  // Don't sell beds that are already taken (site bookings + ones staff added in the admin).
  if (!fits(await listOrders(), booking)) return json(409, { error: "no_availability" });

  const orders = getStore("orders");
  const orderId = Number(Netlify.env.get("ORDER_ID_BASE") || 1000000) + (now % 1e8) + Math.floor(Math.random() * 1000);
  const order = { ...booking, orderId, source: "site", paidAmount: 0, status: "pending", createdAt: new Date(now).toISOString() };
  order.guestConfirmed = !needsConfirmation(order, now); // booked less than 24h before arrival → nothing to confirm
  order.confirmToken = newConfirmToken();
  await orders.setJSON(String(orderId), order);

  const base = siteUrl || new URL(req.url).origin;

  if (booking.paymentMethod === "cash") {
    // Cash on arrival: the place is reserved, the guest pays at the reception.
    const cashOrder = { ...order, status: "cash_pending",
      history: [{ at: order.createdAt, by: "сайт", action: "бронь с оплатой наличными при заезде" }] };
    const mailed = await mailGuest(cashOrder, "created", now);
    await orders.setJSON(String(orderId), mailed);
    await notify(bookingText(cashOrder, "💵 Новая бронь — наличные при заезде"));
    await transferFromBooking(cashOrder);
    return json(200, { redirectUrl: `${base}/success-cash.html` });
  }

  if (isDemo()) {
    // DEMO mode: no bank credentials yet — no real money moves.
    await orders.setJSON(String(orderId), { ...order, status: "demo" });
    await notify(bookingText(order, "🧪 ДЕМО-бронь (без оплаты)"));
    return json(200, { redirectUrl: `${base}/success.html?demo=1` });
  }

  try {
    const { paymentId, redirectUrl } = await initPayment({
      orderId,
      amount: booking.total,
      description: `Elite Hostel Yerevan #${orderId}`,
      backUrl: `${base}/api/payment-result?o=${orderId}`, // our order number travels back with the guest
      lang: booking.lang
    });
    await orders.setJSON(String(orderId), { ...order, paymentId });
    return json(200, { redirectUrl });
  } catch (e) {
    console.error("init_payment_error", e.message);
    await orders.setJSON(String(orderId), { ...order, status: "init_failed" });
    return json(502, { error: "payment_unavailable" });
  }
};

export const config = { path: "/api/create-payment" };
