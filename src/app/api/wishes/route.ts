import { cleanEmail, cleanName, isEmail } from "@/lib/campaign";
import { sql } from "@/lib/db";
import { json, rateLimit, refuseCrossSite } from "@/lib/guard";
import { cleanWishText } from "@/lib/wishes";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await sql<{ id: string; naam: string; wens: string; created_at: string }>(
    `select id, naam, wens, created_at
     from new_year_wishes
     where publiek = true
     order by created_at desc
     limit 60`,
  );
  return json({ wishes: rows });
}

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;
  const limited = await rateLimit(request, "wishes", 8);
  if (limited) return limited;

  let payload: Record<string, unknown> = {};
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }

  if (typeof payload.website === "string" && payload.website.trim() !== "") {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }

  const naam = cleanName(payload.naam);
  const wens = cleanWishText(payload.wens, 500);
  const voorspelling = cleanWishText(payload.voorspelling, 280);
  const emailRaw = cleanEmail(payload.email);
  const email = emailRaw === "" ? null : emailRaw;
  const publiek = payload.publiek === true;

  if (!naam) return json({ error: "Vul je naam in." }, 400);
  if (wens.length < 2) return json({ error: "Schrijf een korte nieuwjaarswens." }, 400);
  if (email && !isEmail(email)) return json({ error: "Dat e-mailadres lijkt niet te kloppen." }, 400);

  const id = crypto.randomUUID();
  await sql(
    `insert into new_year_wishes (id, naam, wens, email, voorspelling, publiek)
     values ($1, $2, $3, $4, $5, $6)`,
    [id, naam, wens, email, voorspelling || null, publiek],
  );

  return json({ ok: true, publiek });
}
