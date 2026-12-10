// Picks the bank used for card payments.
//   PAYMENT_BANK = "ardshinbank" | "acba"  → ArCa iPay gateway (_lib/arca.mjs)
//   PAYMENT_BANK = "ameriabank"            → Ameriabank vPOS (_lib/ameria.mjs)
// Without bank credentials the site runs in DEMO mode (no real payments).
import * as arca from "./arca.mjs";
import * as ameria from "./ameria.mjs";

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";

function provider() {
  const bank = (env("PAYMENT_BANK") || "ardshinbank").toLowerCase();
  if (bank === "ameriabank" || bank === "ameria") return { name: "ameria", api: ameria, ready: !ameria.isDemo() };
  return { name: "arca", api: arca, ready: arca.isConfigured() };
}

export function isDemo() {
  return !provider().ready;
}

export function providerName() {
  return provider().name;
}

export function initPayment(args) {
  return provider().api.initPayment(args);
}

export function getPaymentDetails(paymentId) {
  return provider().api.getPaymentDetails(paymentId);
}
