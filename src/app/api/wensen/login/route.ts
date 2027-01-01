import { json, rateLimit, refuseCrossSite } from "@/lib/guard";
import { adminConfigured, adminCookie, adminKey, safeEqual } from "@/lib/wensenAuth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;
  const limited = await rateLimit(request, "wensen-login", 8);
  if (limited) return limited;

  if (!adminConfigured()) {
    return json({ error: "De wenseninbox is nog niet geopend." }, 503);
  }

  let payload: { key?: unknown } = {};
  try {
    payload = (await request.json()) as { key?: unknown };
  } catch {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }

  const key = typeof payload.key === "string" ? payload.key.trim() : "";
  if (!key || !safeEqual(key, adminKey())) {
    return json({ error: "Die sleutel klopt niet." }, 401);
  }

  const secure = new URL(request.url).protocol === "https:";
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "cache-control": "private, no-store",
      "set-cookie": adminCookie(secure),
    },
  });
}
