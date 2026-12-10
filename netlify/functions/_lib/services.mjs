// Transfers & tours: validation and storage of guest requests.
import { getStore } from "@netlify/blobs";
import catalog from "../../../public/services.json" with { type: "json" };

export const services = catalog.services;
export const SERVICE_STATUSES = ["new", "confirmed", "done", "cancelled"];
export const servicesStore = () => getStore("services");

const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,180}\.[a-z]{2,}$/i;
const PHONE_RE = /^[+\d][\d\s()-]{5,24}$/;

export function validateServiceRequest(input) {
  if (!input || typeof input !== "object") return { error: "bad_request" };
  const svc = services.find(s => s.id === input.serviceId);
  if (!svc) return { error: "bad_service" };
  if (svc.soon) return { error: "not_available" };       // shown on the site as "coming soon"

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (!DATE_RE.test(input.date) || input.date < yesterday) return { error: "bad_date" };
  const in1y = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
  if (input.date > in1y) return { error: "bad_date" };

  const time = clean(input.time, 5);
  if (time && !TIME_RE.test(time)) return { error: "bad_time" };

  const persons = Number(input.persons);
  const maxP = svc.maxPersons || 20;
  if (!Number.isInteger(persons) || persons < 1 || persons > maxP) return { error: "bad_persons" };

  const name = clean(input.name, 80);
  const phone = clean(input.phone, 25);
  const email = clean(input.email, 120);
  if (name.length < 2 || !PHONE_RE.test(phone) || (email && !EMAIL_RE.test(email))) return { error: "bad_contact" };

  const direction = svc.type === "transfer" ? (input.direction === "to_airport" ? "to_airport" : "from_airport") : undefined;
  const total = svc.per === "person" ? svc.price * persons : svc.price;

  return {
    request: {
      serviceId: svc.id,
      serviceName: svc.name.ru,
      type: svc.type,
      date: input.date,
      time,
      direction,
      flight: clean(input.flight, 20),
      persons,
      name, phone, email,
      comment: clean(input.comment, 300),
      lang: ["en", "ru", "hy"].includes(input.lang) ? input.lang : "en",
      total,
      currency: catalog.currency,
      today
    }
  };
}

export function serviceText(r, title) {
  const dir = r.direction === "to_airport" ? "хостел → аэропорт" : r.direction === "from_airport" ? "аэропорт → хостел" : "";
  return [
    title,
    `№${r.id} · ${r.serviceName}${dir ? " (" + dir + ")" : ""}`,
    `Дата: ${r.date}${r.time ? " " + r.time : ""}${r.flight ? " · рейс " + r.flight : ""}`,
    `Человек: ${r.persons} · сумма ≈ ${r.total} ${r.currency} (оплата на месте)`,
    `Гость: ${r.name}`,
    `Тел: ${r.phone}${r.email ? " · " + r.email : ""}`,
    r.bookingId ? `Бронь: №${r.bookingId}` : "",
    r.comment ? `Комментарий: ${r.comment}` : ""
  ].filter(Boolean).join("\n");
}

export async function saveServiceRequest(req, extra = {}) {
  const now = Date.now();
  const id = 500000000 + (now % 1e8) + Math.floor(Math.random() * 1000);
  const rec = { ...req, ...extra, id, status: "new", createdAt: new Date(now).toISOString(),
    history: [{ at: new Date(now).toISOString(), by: extra.bookingId ? "сайт (из брони)" : "сайт", action: "заявка создана" }] };
  delete rec.today;
  await servicesStore().setJSON(String(id), rec);
  return rec;
}
