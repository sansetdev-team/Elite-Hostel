// Creates a staff login for the admin panel.
//   node scripts/create-admin.mjs sasha
// Asks for a password, generates a 2FA secret and prints what to put into
// the ADMIN_USERS environment variable on Netlify.
import { createInterface } from "node:readline/promises";
import { randomBytes } from "node:crypto";
import { hashPassword, totpCode } from "../netlify/functions/_lib/auth.mjs";

const login = (process.argv[2] || "").trim().toLowerCase();
if (!/^[a-z0-9_.-]{3,40}$/.test(login)) {
  console.error("Usage: node scripts/create-admin.mjs <login>   (latin letters/digits, 3–40 chars)");
  process.exit(1);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question("Пароль (минимум 12 символов): ");
rl.close();
if (password.length < 12) { console.error("Слишком короткий пароль."); process.exit(1); }

// 20 random bytes → base32 secret for Google Authenticator / Authy / 1Password
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
let bits = "";
for (const b of randomBytes(20)) bits += b.toString(2).padStart(8, "0");
let secret = "";
for (let i = 0; i < bits.length; i += 5) secret += alphabet[parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];

const entry = { [login]: { hash: hashPassword(password), totp: secret } };
const otpauth = `otpauth://totp/${encodeURIComponent("Elite Hostel:" + login)}?secret=${secret}&issuer=${encodeURIComponent("Elite Hostel")}`;

console.log("\n1) Добавь в приложение-аутентификатор (Google Authenticator) секрет вручную:");
console.log("   " + secret);
console.log("   или открой ссылку / сделай из неё QR-код:\n   " + otpauth);
console.log("   Проверка: сейчас приложение должно показывать код " + totpCode(secret, Math.floor(Date.now() / 30000)));
console.log("\n2) Вставь в переменную ADMIN_USERS на Netlify (если там уже есть люди — добавь этот ключ в тот же JSON):");
console.log("   " + JSON.stringify(entry));
console.log("\n3) Если ещё нет SESSION_SECRET — вот случайное значение:");
console.log("   " + randomBytes(48).toString("base64url"));
console.log("\nНикому не пересылай эти данные и не сохраняй их в коде.\n");
