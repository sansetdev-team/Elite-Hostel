"use strict";
const T = {
  en: { title: "Confirm your booking", text: "Press the button to confirm that you are coming.", btn: "Confirm my booking", wait: "Confirming…",
        confirmed: "✓ Thank you! Your booking is confirmed. See you soon!", already: "✓ Your booking is already confirmed.",
        late: "The confirmation deadline has passed. Please contact us.", cancelled: "This booking has been cancelled. Please contact us.",
        invalid: "The link is invalid. Please use the link from your latest email.", error: "Something went wrong. Please try again." },
  ru: { title: "Подтверждение брони", text: "Нажмите кнопку, чтобы подтвердить, что вы приедете.", btn: "Подтвердить бронь", wait: "Подтверждаем…",
        confirmed: "✓ Спасибо! Бронь подтверждена. Ждём вас!", already: "✓ Бронь уже подтверждена.",
        late: "Срок подтверждения прошёл. Пожалуйста, свяжитесь с нами.", cancelled: "Эта бронь отменена. Пожалуйста, свяжитесь с нами.",
        invalid: "Ссылка недействительна. Используйте ссылку из последнего письма.", error: "Что-то пошло не так. Попробуйте ещё раз." },
  hy: { title: "Ամրագրման հաստատում", text: "Սեղմեք կոճակը՝ հաստատելու, որ կգաք։", btn: "Հաստատել ամրագրումը", wait: "Հաստատում…",
        confirmed: "✓ Շնորհակալություն։ Ամրագրումը հաստատված է։ Սպասում ենք ձեզ։", already: "✓ Ամրագրումն արդեն հաստատված է։",
        late: "Հաստատման ժամկետն անցել է։ Խնդրում ենք կապվել մեզ հետ։", cancelled: "Այս ամրագրումը չեղարկված է։ Խնդրում ենք կապվել մեզ հետ։",
        invalid: "Հղումն անվավեր է։ Օգտագործեք վերջին նամակի հղումը։", error: "Ինչ-որ բան սխալ գնաց։ Փորձեք կրկին։" }
};

document.addEventListener("DOMContentLoaded", () => {
  const q = new URLSearchParams(location.search);
  const t = T[q.get("l")] || T.en;
  document.documentElement.lang = q.get("l") || "en";
  const $ = (id) => document.getElementById(id);
  $("title").textContent = t.title;
  $("text").textContent = t.text;
  $("confirmBtn").textContent = t.btn;

  const id = q.get("id"), token = q.get("t");
  // Remove the secret token from the address bar and history.
  history.replaceState(null, "", "/confirm.html?l=" + encodeURIComponent(q.get("l") || "en"));
  if (!id || !token) { $("msg").textContent = t.invalid; $("confirmBtn").hidden = true; return; }

  $("confirmBtn").addEventListener("click", async () => {
    const btn = $("confirmBtn");
    btn.disabled = true; btn.textContent = t.wait; $("msg").textContent = "";
    try {
      const res = await fetch("/api/confirm", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, t: token })
      });
      const data = await res.json().catch(() => ({}));
      const msg = t[data.result] || t.error;
      if (data.result === "confirmed" || data.result === "already") {
        $("text").textContent = msg; $("msg").textContent = ""; btn.hidden = true;
      } else {
        $("msg").textContent = msg;
        btn.disabled = false; btn.textContent = t.btn;
        if (data.result !== undefined && data.result !== "error") btn.hidden = true;
      }
    } catch (e) {
      $("msg").textContent = t.error; btn.disabled = false; btn.textContent = t.btn;
    }
  });
});
