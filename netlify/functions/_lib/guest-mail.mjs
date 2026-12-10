// Sends the guest an email about their booking and records it in the booking history.
import { randomBytes } from "node:crypto";
import { rooms, confirmDeadline, needsConfirmation } from "./orders.mjs";
import { buildEmail, sendEmail } from "./email.mjs";

export const newConfirmToken = () => randomBytes(24).toString("base64url");

// kind: "created" | "reminder" | "cancelled". Returns the order with history updated.
export async function mailGuest(o, kind, now = Date.now()) {
  if (!o.email) return o;
  const room = rooms.find(r => r.id === o.roomId);
  const roomName = room ? (room.name[o.lang] || room.name.en) : o.roomName;
  const withButton = kind !== "cancelled" && !o.guestConfirmed && needsConfirmation(o, now) && !!o.confirmToken;
  const mail = buildEmail(o, kind, { roomName, deadline: confirmDeadline(o), withButton });
  const sent = await sendEmail(o.email, mail, `${o.orderId}-${kind}`);
  if (!sent) return o;
  const label = { created: "письмо гостю: бронь принята", reminder: "письмо гостю: напоминание подтвердить", cancelled: "письмо гостю: бронь отменена" }[kind];
  return { ...o, history: [...(o.history || []), { at: new Date(now).toISOString(), by: "система", action: label + (withButton ? " (с кнопкой подтверждения)" : "") }] };
}
