import { cleanEmail, cleanName, isEmail, isFocus, isGroep, isHouding, isJackpot } from "@/lib/campaign";
import { sql } from "@/lib/db";
import { json, rateLimit, refuseCrossSite, webhookTarget } from "@/lib/guard";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;
  const limited = await rateLimit(request, "leads", 12);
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

  const email = cleanEmail(payload.email);
  const optIn = payload.optIn === true;
  const predictionId = typeof payload.predictionId === "string" ? payload.predictionId.trim() : "";
  if (!isEmail(email)) return json({ error: "Vul een geldig e-mailadres in." }, 400);
  if (!optIn) return json({ error: "Vink het vakje aan om je voorspelling te openen." }, 400);
  if (!/^[0-9a-f-]{36}$/i.test(predictionId)) {
    return json({ error: "Vraag eerst je voorspelling aan." }, 400);
  }

  const rows = await sql<{
    id: string;
    naam: string;
    groep: string;
    jackpot: string;
    focus: string;
    houding: string;
    body: string;
  }>("select id, naam, groep, jackpot, focus, houding, body from predictions where id = $1", [predictionId]);
  const prediction = rows[0];
  if (!prediction) return json({ error: "Die voorspelling is niet meer beschikbaar. Vraag ze opnieuw aan." }, 404);

  const naam = cleanName(payload.naam) || prediction.naam;
  const groep = typeof payload.groep === "string" && isGroep(payload.groep) ? payload.groep : prediction.groep;
  const jackpot =
    typeof payload.jackpot === "string" && isJackpot(payload.jackpot) ? payload.jackpot : prediction.jackpot;
  const focus = typeof payload.focus === "string" && isFocus(payload.focus) ? payload.focus : prediction.focus;
  const houding =
    typeof payload.houding === "string" && isHouding(payload.houding) ? payload.houding : prediction.houding;

  await sql(
    `insert into campaign_leads (id, email, naam, groep, jackpot, focus, houding, prediction_id, opt_in)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [crypto.randomUUID(), email, naam, groep, jackpot, focus, houding, predictionId, true],
  );

  const target = webhookTarget();
  if (target) {
    try {
      await fetch(target, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          naam,
          groep,
          jackpot,
          focus,
          houding,
          source: "nieuwjaar-2027",
        }),
        redirect: "error",
      });
    } catch {
      // De voorspelling blijft open, ook als Systeme even niet bereikbaar is.
    }
  }

  return json({
    ok: true,
    body: prediction.body,
  });
}
