// ArCa iPay adapter — used by Ardshinbank, ACBA Bank and other Armenian banks
// that work through the ArCa payment gateway.
// Card data is entered ONLY on the bank's/ArCa's page; this code never sees it.
//
// IMPORTANT: method and field names follow the common ArCa iPay REST API
// (register.do / getOrderStatusExtended.do). When the bank activates vPOS it sends
// the official API document, gateway addresses and test logins — check everything
// against it and run test payments before going live.
//
// Env vars:
//   ARCA_USERNAME, ARCA_PASSWORD   — vPOS API login/password from the bank
//   ARCA_TEST_MODE                 — "false" for real payments (default: test gateway)
//   ARCA_API_URL                   — optional: exact API base URL if the bank gives another one

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";

export function isConfigured() {
  return !!env("ARCA_USERNAME") && !!env("ARCA_PASSWORD");
}

function baseUrl() {
  if (env("ARCA_API_URL")) return env("ARCA_API_URL").replace(/\/$/, "");
  return env("ARCA_TEST_MODE") === "false"
    ? "https://ipay.arca.am/payment/rest"
    : "https://ipaytest.arca.am:8445/payment/rest";
}

async function call(method, params) {
  const body = new URLSearchParams({ userName: env("ARCA_USERNAME"), password: env("ARCA_PASSWORD"), ...params });
  const res = await fetch(`${baseUrl()}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error("bank_http_" + res.status);
  return res.json();
}

const LANG = { en: "en", ru: "ru", hy: "hy" };

// amount in AMD → ArCa wants minor units (AMD × 100)
export async function initPayment({ orderId, amount, description, backUrl, lang }) {
  const data = await call("register.do", {
    orderNumber: String(orderId),
    amount: String(Math.round(amount * 100)),
    currency: "051",
    returnUrl: backUrl,
    description,
    language: LANG[lang] || "en"
  });
  if ((data.errorCode && String(data.errorCode) !== "0") || !data.orderId || !data.formUrl) {
    throw new Error("bank_init_failed: " + (data.errorMessage || data.errorCode));
  }
  return { paymentId: data.orderId, redirectUrl: data.formUrl };
}

// Ask the gateway directly whether the payment went through.
export async function getPaymentDetails(paymentId) {
  const data = await call("getOrderStatusExtended.do", { orderId: paymentId });
  return {
    ok: String(data.errorCode || "0") === "0" && Number(data.orderStatus) === 2, // 2 = paid (deposited)
    orderId: Number(data.orderNumber),
    amount: Number(data.amount) / 100,
    state: String(data.orderStatus),
    raw: { orderStatus: data.orderStatus, actionCode: data.actionCode }
  };
}
