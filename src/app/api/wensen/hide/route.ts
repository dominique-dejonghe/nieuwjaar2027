import { sql } from "@/lib/db";
import { json, refuseCrossSite } from "@/lib/guard";
import { adminConfigured, isAdminRequest } from "@/lib/wensenAuth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;
  if (!adminConfigured()) return json({ error: "De wenseninbox is nog niet geopend." }, 503);
  if (!isAdminRequest(request)) return json({ error: "Geen toegang." }, 401);

  let payload: { id?: unknown } = {};
  try {
    payload = (await request.json()) as { id?: unknown };
  } catch {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }
  const id = typeof payload.id === "string" ? payload.id.trim() : "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "Onbekende wens." }, 400);

  await sql("update new_year_wishes set publiek = false where id = $1", [id]);
  return json({ ok: true });
}
