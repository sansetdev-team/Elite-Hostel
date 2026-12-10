// GET /api/payment-result  — the bank sends the guest back here after payment.
// We do NOT trust the query string: we ask the bank directly and compare
// the order number and amount with what we stored.
import { getStore } from "@netlify/blobs";
import { getPaymentDetails } from "./_lib/payment.mjs";
import { notify, bookingText } from "./_lib/telegram.mjs";
import { mailGuest } from "./_lib/guest-mail.mjs";
import { transferFromBooking } from "./_lib/transfer.mjs";

const go = (path) => new Response(null, { status: 302, headers: { Location: path, "Cache-Control": "no-store" } });

export default async (req) => {
  const q = new URL(req.url).searchParams;
  // Our order number: "o" (we add it to the return URL) or Ameriabank's "orderID".
  const orderId = q.get("o") || q.get("orderID") || "";
  // The bank's payment id: ArCa (Ardshinbank, ACBA) sends "orderId", Ameriabank sends "paymentID".
  const paymentId = q.get("paymentID") || q.get("paymentId") || q.get("orderId") || "";
  if (!/^\d{1,12}$/.test(orderId) || !/^[\w-]{6,64}$/.test(paymentId)) return go("/fail.html");

  const orders = getStore("orders");
  const order = await orders.get(orderId, { type: "json" });
  if (!order || order.paymentId !== paymentId) return go("/fail.html");
  if (order.status === "paid") return go("/success.html"); // already processed (page refresh)

  let details;
  try {
    details = await getPaymentDetails(paymentId);
  } catch (e) {
    console.error("payment_check_error", e.message);
    return go("/fail.html");
  }

  const paid = details.ok && details.orderId === order.orderId && details.amount === order.total;
  if (!paid) {
    await orders.setJSON(orderId, { ...order, status: "failed", bank: details.raw });
    return go("/fail.html");
  }

  const paidOrder = { ...order, status: "paid", paidAmount: order.total, paidAt: new Date().toISOString(), bank: details.raw };
  await orders.setJSON(orderId, await mailGuest(paidOrder, "created"));
  await notify(bookingText(order, "✅ Новая оплаченная бронь"));
  await transferFromBooking(order);
  return go("/success.html");
};

export const config = { path: "/api/payment-result" };
