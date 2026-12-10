// Guest emails via Resend (https://resend.com).
// Env: RESEND_API_KEY, MAIL_FROM (e.g. "Elite Hostel Yerevan <booking@elitehostel.am>"),
//      MAIL_REPLY_TO (optional: where guest replies go, e.g. the hostel's Gmail).
// Without RESEND_API_KEY nothing is sent (staff still get Telegram messages).

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function siteUrl() {
  return (env("URL") || "").replace(/\/$/, "");
}

export function confirmUrl(o) {
  return `${siteUrl()}/confirm.html?id=${o.orderId}&t=${o.confirmToken}&l=${o.lang || "en"}`;
}

const TXT = {
  en: {
    createdSubj: "Your booking at Elite Hostel Yerevan №",
    reminderSubj: "Please confirm your booking №",
    cancelledSubj: "Your booking was cancelled №",
    hello: "Hello",
    created: "Thank you! We have received your booking.",
    reminder: "Your stay is coming soon. Please confirm that you are coming.",
    cancelled: "Your booking was not confirmed in time and has been cancelled automatically.",
    cancelledFee: "As it was paid by card, a fee equal to the first night is retained; the rest will be refunded to your card.",
    room: "Room", dates: "Dates", guests: "Guests", total: "Total", pay: "Payment",
    card: "card (paid)", cash: "cash on arrival",
    button: "Confirm my booking",
    rule: "Please confirm at least 24 hours before check-in (check-in at 14:00). Unconfirmed bookings are cancelled automatically; for card payments a fee equal to the first night is retained.",
    deadline: "Confirm before",
    questions: "Questions? Just reply to this email."
  },
  ru: {
    createdSubj: "Ваша бронь в Elite Hostel Yerevan №",
    reminderSubj: "Подтвердите бронь №",
    cancelledSubj: "Бронь отменена №",
    hello: "Здравствуйте",
    created: "Спасибо! Мы получили вашу бронь.",
    reminder: "Скоро ваш заезд. Пожалуйста, подтвердите, что вы приедете.",
    cancelled: "Бронь не была подтверждена вовремя и отменена автоматически.",
    cancelledFee: "Так как оплата была картой, удержан штраф в размере стоимости первой ночи, остальное вернётся на карту.",
    room: "Номер", dates: "Даты", guests: "Гостей", total: "Сумма", pay: "Оплата",
    card: "картой (оплачено)", cash: "наличными при заезде",
    button: "Подтвердить бронь",
    rule: "Подтвердите бронь не позднее чем за 24 часа до заезда (заезд в 14:00). Неподтверждённая бронь отменяется автоматически, при оплате картой удерживается штраф в размере стоимости первой ночи.",
    deadline: "Подтвердить до",
    questions: "Есть вопросы? Просто ответьте на это письмо."
  },
  hy: {
    createdSubj: "Ձեր ամրագրումը Elite Hostel Yerevan-ում №",
    reminderSubj: "Հաստատեք ամրագրումը №",
    cancelledSubj: "Ամրագրումը չեղարկվել է №",
    hello: "Բարև Ձեզ",
    created: "Շնորհակալություն։ Մենք ստացել ենք ձեր ամրագրումը։",
    reminder: "Շուտով ձեր ժամանումն է։ Խնդրում ենք հաստատել, որ կգաք։",
    cancelled: "Ամրագրումը ժամանակին չի հաստատվել և ինքնաբերաբար չեղարկվել է։",
    cancelledFee: "Քանի որ վճարումը կատարվել է քարտով, պահվել է տուգանք՝ առաջին գիշերվա արժեքի չափով, մնացածը կվերադարձվի քարտին։",
    room: "Սենյակ", dates: "Ամսաթվեր", guests: "Հյուրեր", total: "Գումար", pay: "Վճարում",
    card: "քարտով (վճարված)", cash: "կանխիկ ժամանելիս",
    button: "Հաստատել ամրագրումը",
    rule: "Հաստատեք ամրագրումը ժամանումից առնվազն 24 ժամ առաջ (ժամանումը՝ 14:00)։ Չհաստատված ամրագրումը ինքնաբերաբար չեղարկվում է, քարտով վճարման դեպքում պահվում է տուգանք՝ առաջին գիշերվա արժեքի չափով։",
    deadline: "Հաստատել մինչև",
    questions: "Հարցե՞ր ունեք։ Պարզապես պատասխանեք այս նամակին։"
  }
};

const fmtDeadline = (ms) => {
  const d = new Date(ms + 4 * 3600e3).toISOString();
  return `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)} ${d.slice(11, 16)}`;
};

// kind: "created" | "reminder" | "cancelled"
export function buildEmail(o, kind, { roomName, deadline, withButton }) {
  const t = TXT[o.lang] || TXT.en;
  const subject = (kind === "created" ? t.createdSubj : kind === "reminder" ? t.reminderSubj : t.cancelledSubj) + o.orderId;
  const intro = kind === "created" ? t.created : kind === "reminder" ? t.reminder : t.cancelled;
  const rows = [
    [t.room, roomName],
    [t.dates, `${o.checkIn} → ${o.checkOut}`],
    [t.guests, String(o.guests)],
    [t.total, `${o.total} AMD`],
    [t.pay, o.paymentMethod === "cash" ? t.cash : t.card]
  ];
  const url = confirmUrl(o);
  const button = withButton
    ? `<p style="margin:24px 0"><a href="${esc(url)}" style="background:#b5532a;color:#fff;padding:14px 24px;border-radius:10px;text-decoration:none;font-weight:600;display:inline-block">${esc(t.button)}</a></p>
       <p style="color:#6f655d;font-size:14px">${esc(t.deadline)}: <b>${esc(fmtDeadline(deadline))}</b></p>`
    : "";
  const extra = kind === "cancelled" && o.status === "cancelled_fee" ? `<p>${esc(t.cancelledFee)}</p>` : "";

  const html = `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;color:#2b2420;background:#fbf8f3;padding:20px">
<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e7ded4;border-radius:14px;padding:24px">
<h2 style="margin:0 0 12px">Elite Hostel <span style="color:#b5532a">Yerevan</span></h2>
<p>${esc(t.hello)}, ${esc(o.name)}!</p>
<p>${esc(intro)}</p>${extra}
<table style="border-collapse:collapse;width:100%;font-size:15px">${rows.map(([k, v]) =>
  `<tr><td style="padding:6px 0;color:#6f655d">${esc(k)}</td><td style="padding:6px 0;text-align:right"><b>${esc(v)}</b></td></tr>`).join("")}</table>
${button}
${kind !== "cancelled" ? `<p style="background:#fff3cd;border-radius:10px;padding:12px;font-size:14px">${esc(t.rule)}</p>` : ""}
<p style="color:#6f655d;font-size:14px">${esc(t.questions)}</p>
</div></body></html>`;

  const text = [`${t.hello}, ${o.name}!`, intro, kind === "cancelled" && o.status === "cancelled_fee" ? t.cancelledFee : "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    withButton ? `\n${t.button}: ${url}\n${t.deadline}: ${fmtDeadline(deadline)}` : "",
    kind !== "cancelled" ? `\n${t.rule}` : "", t.questions].filter(Boolean).join("\n");

  return { subject, html, text };
}

export async function sendEmail(to, { subject, html, text }, idempotencyKey) {
  const key = env("RESEND_API_KEY");
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {})
      },
      body: JSON.stringify({
        from: env("MAIL_FROM") || "Elite Hostel Yerevan <booking@example.am>", to: [to], subject, html, text,
        ...(env("MAIL_REPLY_TO") ? { reply_to: env("MAIL_REPLY_TO") } : {})
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) console.error("email_failed", res.status);
    return res.ok;
  } catch (e) {
    console.error("email_error", e.message);
    return false;
  }
}
