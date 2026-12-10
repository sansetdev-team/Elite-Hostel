// POST /api/service-request — guest orders a transfer or a tour (paid on the spot).
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import { validateServiceRequest, saveServiceRequest, serviceText } from "./_lib/services.mjs";
import { notify } from "./_lib/telegram.mjs";

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  const host = req.headers.get("host"), origin = req.headers.get("origin");
  if (origin && host && new URL(origin).host !== host) return json(403, { error: "forbidden" });

  const raw = await req.text();
  if (raw.length > 3000) return json(413, { error: "too_large" });
  let input;
  try { input = JSON.parse(raw); } catch { return json(400, { error: "bad_json" }); }
  if (input.website) return json(400, { error: "bad_request" }); // honeypot

  // max 5 requests per 10 minutes per IP
  const limits = getStore("ratelimit");
  const key = "svc-" + createHash("sha256").update(context.ip || "?").digest("hex").slice(0, 32);
  const now = Date.now();
  const hits = ((await limits.get(key, { type: "json" })) || []).filter(t => now - t < 10 * 60e3);
  if (hits.length >= 5) return json(429, { error: "too_many_requests" });
  await limits.setJSON(key, [...hits, now]);

  const { request, error } = validateServiceRequest(input);
  if (error) return json(400, { error });
  const rec = await saveServiceRequest(request);
  await notify(serviceText(rec, rec.type === "transfer" ? "🚕 Заявка на трансфер" : "🗺 Заявка на тур"));
  return json(200, { ok: true, id: rec.id });
};

export const config = { path: "/api/service-request" };
