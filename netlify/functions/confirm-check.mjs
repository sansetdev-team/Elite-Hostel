// Runs every hour (Netlify scheduled function).
// 1) 24 hours before the deadline: reminds staff in Telegram which guests to call.
// 2) At the deadline: cancels bookings the guest has not confirmed.
//    Cash → cancelled. Card → cancelled with a fee (first night); staff refunds the rest in the bank.
import { listOrders, ordersStore, confirmDeadline, cardPenalty } from "./_lib/orders.mjs";
import { notify } from "./_lib/telegram.mjs";
import { mailGuest } from "./_lib/guest-mail.mjs";

const WAITING = new Set(["cash_pending", "paid", "confirmed"]);
const fmt = (ms) => new Date(ms + 4 * 3600e3).toISOString().slice(5, 16).replace("T", " ").replace(/^(\d\d)-(\d\d)/, "$2.$1");

export async function runCheck(now = Date.now()) {
  const store = ordersStore();
  const orders = await listOrders();
  const reminders = [];
  const cancelled = [];

  for (const o of orders) {
    if (!WAITING.has(o.status) || o.guestConfirmed) continue;
    const deadline = confirmDeadline(o);
    const at = new Date(now).toISOString();

    if (now >= deadline) {
      const card = o.paymentMethod === "card" && (o.paidAmount || 0) > 0;
      const fee = card ? cardPenalty(o) : 0;
      const updated = {
        ...o,
        status: card ? "cancelled_fee" : "cancelled",
        penalty: fee,
        refundDue: card ? (o.paidAmount || 0) - fee : 0,
        history: [...(o.history || []), {
          at, by: "система",
          action: card
            ? `авто-отмена: не подтверждена за 24 ч. Штраф ${fee} ֏, вернуть гостю ${(o.paidAmount || 0) - fee} ֏`
            : "авто-отмена: не подтверждена за 24 ч до заезда"
        }]
      };
      const mailed = await mailGuest(updated, "cancelled", now);
      await store.setJSON(String(o.orderId), mailed);
      cancelled.push(mailed);
    } else if (now >= deadline - 24 * 3600e3 && !o.reminderSent) {
      const mailed = await mailGuest({ ...o, reminderSent: true }, "reminder", now);
      await store.setJSON(String(o.orderId), mailed);
      reminders.push({ ...mailed, deadline });
    }
  }

  if (reminders.length) {
    await notify(["⏳ Брони ждут подтверждения гостя (гостям с email отправлено напоминание с кнопкой). Если нет email — позвоните:",
      ...reminders.map(o => `№${o.orderId} ${o.name}, ${o.phone}${o.email ? " ✉️" : " (нет email)"} — заезд ${o.checkIn}, подтвердить до ${fmt(o.deadline)}`)].join("\n"));
  }
  for (const o of cancelled) {
    await notify(o.status === "cancelled_fee"
      ? `❌ Авто-отмена №${o.orderId} ${o.name} (${o.checkIn}). Оплата картой ${o.paidAmount} ֏: удержать штраф ${o.penalty} ֏, вернуть ${o.refundDue} ֏ через банк.`
      : `❌ Авто-отмена №${o.orderId} ${o.name} (${o.checkIn}), наличные — место освобождено.`);
  }
  return { reminders: reminders.length, cancelled: cancelled.length };
}

export default async () => {
  const r = await runCheck();
  console.log("confirm-check", r);
};

export const config = { schedule: "@hourly" };
