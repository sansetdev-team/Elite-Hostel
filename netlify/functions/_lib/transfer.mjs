
// Booking with "need airport transfer" ticked → creates a transfer request linked to the booking.
import { saveServiceRequest, serviceText, services } from "./services.mjs";
import { notify as tgNotify } from "./telegram.mjs";
export async function transferFromBooking(o) {
  if (!o.transfer) return;
  const svc = services.find(s => s.id === "airport");
  if (!svc) return;
  const rec = await saveServiceRequest({
    serviceId: svc.id, serviceName: svc.name.ru, type: "transfer", date: o.checkIn, time: "", direction: "from_airport",
    flight: o.flight || "", persons: Math.min(o.guests, svc.maxPersons || 4), name: o.name, phone: o.phone, email: o.email,
    comment: "", lang: o.lang, total: svc.price, currency: "AMD"
  }, { bookingId: o.orderId });
  await tgNotify(serviceText(rec, "🚕 Трансфер к брони"));
}
