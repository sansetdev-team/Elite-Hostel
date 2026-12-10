// Ameriabank vPOS adapter.
// Card data is entered ONLY on the bank's page; this code never sees it.
//
// IMPORTANT: field names below follow Ameriabank vPOS 3.x as commonly documented.
// When the hostel signs the vPOS contract, the bank sends the official API document
// and test credentials — check every field and response code against it before going live.
//
// Without credentials (env vars empty) the site runs in DEMO mode: no real payment,
// the guest is sent straight to the success page so the flow can be tested.

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";

export function isDemo() {
  return !env("AMERIA_CLIENT_ID") || !env("AMERIA_USERNAME") || !env("AMERIA_PASSWORD");
}

function baseUrl() {
  return env("AMERIA_TEST_MODE") === "false"
    ? "https://services.ameriabank.am"
    : "https://servicestest.ameriabank.am";
}

async function post(path, body) {
  const res = await fetch(baseUrl() + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error("bank_http_" + res.status);
  return res.json();
}

const BANK_LANG = { en: "en", ru: "ru", hy: "am" };

export async function initPayment({ orderId, amount, description, backUrl, lang }) {
  const data = await post("/VPOS/api/VPOS/InitPayment", {
    ClientID: env("AMERIA_CLIENT_ID"),
    Username: env("AMERIA_USERNAME"),
    Password: env("AMERIA_PASSWORD"),
    Description: description,
    OrderID: orderId,
    Amount: amount,
    Currency: "051", // AMD
    BackURL: backUrl
  });
  if (Number(data.ResponseCode) !== 1 || !data.PaymentID) {
    throw new Error("bank_init_failed: " + (data.ResponseMessage || data.ResponseCode));
  }
  return {
    paymentId: data.PaymentID,
    redirectUrl: `${baseUrl()}/VPOS/Payments/Pay?id=${encodeURIComponent(data.PaymentID)}&lang=${BANK_LANG[lang] || "en"}`
  };
}

// Ask the bank directly whether the payment really went through.
// Never trust the query string of the return URL on its own — anyone can type it.
export async function getPaymentDetails(paymentId) {
  const data = await post("/VPOS/api/VPOS/GetPaymentDetails", {
    PaymentID: paymentId,
    Username: env("AMERIA_USERNAME"),
    Password: env("AMERIA_PASSWORD")
  });
  return {
    ok: data.ResponseCode === "00",
    orderId: Number(data.OrderID),
    amount: Number(data.Amount),
    state: data.PaymentState || "",
    raw: { ResponseCode: data.ResponseCode, PaymentState: data.PaymentState }
  };
}
