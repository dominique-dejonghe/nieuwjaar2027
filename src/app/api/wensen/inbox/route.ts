import { sql } from "@/lib/db";
import { json } from "@/lib/guard";
import { adminConfigured, isAdminRequest } from "@/lib/wensenAuth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!adminConfigured()) return json({ error: "De wenseninbox is nog niet geopend." }, 503);
  if (!isAdminRequest(request)) return json({ error: "Geen toegang." }, 401);

  const rows = await sql<{
    id: string;
    naam: string;
    wens: string;
    email: string | null;
    voorspelling: string | null;
    publiek: boolean;
    created_at: string;
  }>(
    `select id, naam, wens, email, voorspelling, publiek, created_at
     from new_year_wishes
     order by created_at desc
     limit 300`,
  );
  return json({ wishes: rows });
}
