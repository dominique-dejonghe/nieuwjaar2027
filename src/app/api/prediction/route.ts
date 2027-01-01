import { cleanName, isFocus, isGroep, isHouding, isJackpot } from "@/lib/campaign";
import { sql } from "@/lib/db";
import { json, rateLimit, refuseCrossSite } from "@/lib/guard";
import { composePrediction, enrichPrediction } from "@/lib/prediction";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;
  const limited = await rateLimit(request, "prediction", 30);
  if (limited) return limited;

  let payload: Record<string, unknown> = {};
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }

  const naam = cleanName(payload.naam) || "vriend";
  const groep = typeof payload.groep === "string" && isGroep(payload.groep) ? payload.groep : "kennissen";
  const jackpot = typeof payload.jackpot === "string" && isJackpot(payload.jackpot) ? payload.jackpot : "";
  const focus = typeof payload.focus === "string" && isFocus(payload.focus) ? payload.focus : "";
  const houding = typeof payload.houding === "string" && isHouding(payload.houding) ? payload.houding : "";
  if (!jackpot || !focus || !houding) {
    return json({ error: "Kies eerst je jackpot, je focus en hoe je het jaar ingaat." }, 400);
  }

  const base = composePrediction({ naam, groep, jackpot, focus, houding });
  const prediction = await enrichPrediction(base, { naam, groep, jackpot, focus, houding });
  const id = crypto.randomUUID();
  await sql(
    `insert into predictions (id, naam, groep, jackpot, focus, houding, teaser, body)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, naam, groep, jackpot, focus, houding, prediction.teaser, prediction.body],
  );

  return json({
    id,
    teaser: prediction.teaser,
    body: prediction.body,
  });
}
