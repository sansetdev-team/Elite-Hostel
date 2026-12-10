// Sends booking notifications to the staff Telegram chat.
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID live in Netlify environment variables, never in code.

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";

export async function notify(text) {
  const token = env("TELEGRAM_BOT_TOKEN");
  const chatId = env("TELEGRAM_CHAT_ID");
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Plain text (no parse_mode) so guest-typed text can't inject formatting or links.
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000)
    });
  } catch (e) {
    console.error("telegram_failed");
  }
}

export function bookingText(o, title) {
  return [
    title,
    `Заказ №${o.orderId}`,
    `${o.roomName}`,
    `${o.checkIn} → ${o.checkOut} (${o.nights} ноч.), гостей: ${o.guests}`,
    `Сумма: ${o.total} ${o.currency} · ${o.paymentMethod === "cash" ? "наличные" : "карта"}`,
    `Гость: ${o.name}`,
    `Тел: ${o.phone}`,
    `Email: ${o.email}`,
    o.transfer ? `🚕 Нужен трансфер из аэропорта${o.flight ? " (рейс " + o.flight + ")" : ""}` : ""
  ].filter(Boolean).join("\n");
}
