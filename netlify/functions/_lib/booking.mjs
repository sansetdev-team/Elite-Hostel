// Server-side validation and price calculation.
// The price is ALWAYS calculated here from rooms.json — never taken from the browser.
import config from "../../../public/rooms.json" with { type: "json" };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,180}\.[a-z]{2,}$/i;
const PHONE_RE = /^[+\d][\d\s()-]{5,24}$/;
const LANGS = ["en", "ru", "hy"];

function clean(s, max) {
  // Strip control characters and angle brackets, trim, limit length.
  return String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
}

function utcDate(s) {
  if (!DATE_RE.test(s)) return null;
  const d = new Date(s + "T00:00:00Z");
  return isNaN(d) || d.toISOString().slice(0, 10) !== s ? null : d;
}

export function validateBooking(input) {
  if (!input || typeof input !== "object") return { error: "bad_request" };

  const room = config.rooms.find(r => r.id === input.roomId);
  if (!room) return { error: "bad_room" };

  const inD = utcDate(input.checkIn);
  const outD = utcDate(input.checkOut);
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
  // Allow 1 day of slack for guests in time zones behind UTC.
  if (!inD || !outD || inD < new Date(today - 86400000)) return { error: "bad_dates" };
  const nights = Math.round((outD - inD) / 86400000);
  if (nights < 1 || nights > config.maxNights) return { error: "bad_dates" };

  const guests = Number(input.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > room.maxGuests) return { error: "bad_guests" };

  const name = clean(input.name, 80);
  const email = clean(input.email, 120);
  const phone = clean(input.phone, 25);
  if (name.length < 2 || !EMAIL_RE.test(email) || !PHONE_RE.test(phone)) return { error: "bad_contact" };

  const lang = LANGS.includes(input.lang) ? input.lang : "en";
  const guestNames = [name, ...(Array.isArray(input.otherGuests) ? input.otherGuests : [])
    .map(n => clean(n, 80)).filter(Boolean)].slice(0, guests);
  if (!["card", "cash"].includes(input.paymentMethod)) return { error: "bad_payment_method" };
  const units = room.perRoom ? 1 : guests;
  const total = room.pricePerNight * nights * units;

  return {
    booking: {
      roomId: room.id,
      roomName: room.name.en,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights,
      guests,
      name,
      guestNames,
      email,
      phone,
      lang,
      paymentMethod: input.paymentMethod,
      transfer: input.transfer === true,
      flight: clean(input.flight, 20),
      total,
      currency: config.currency
    }
  };
}
