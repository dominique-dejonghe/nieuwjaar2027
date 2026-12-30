import { cleanName, isGroep, isJackpot } from "@/lib/campaign";
import { json, rateLimit, refuseCrossSite } from "@/lib/guard";
import {
  composeVoice,
  elevenLabsReady,
  readCachedVoice,
  storeVoice,
  synthesizeSpeech,
  voiceCacheKey,
} from "@/lib/voice";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;
  const limited = await rateLimit(request, "voice", 40);
  if (limited) return limited;

  let payload: { naam?: unknown; groep?: unknown; jackpot?: unknown } = {};
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }

  const naam = cleanName(payload.naam);
  const groep = typeof payload.groep === "string" && isGroep(payload.groep) ? payload.groep : "kennissen";
  const jackpot = typeof payload.jackpot === "string" && isJackpot(payload.jackpot) ? payload.jackpot : "";
  const transcript = composeVoice({ naam, groep, jackpot });
  const cacheKey = voiceCacheKey(naam || "vriend", groep, jackpot || "open", transcript);

  const cached = await readCachedVoice(cacheKey);
  if (cached?.audio_base64) {
    return json({
      transcript: cached.transcript,
      cacheKey,
      audio: true,
      source: "cache",
    });
  }

  if (!elevenLabsReady()) {
    await storeVoice(cacheKey, transcript, null, null);
    return json({
      transcript,
      cacheKey,
      audio: false,
      source: "fallback",
    });
  }

  const freshLimit = await rateLimit(request, "voice-fresh", 12);
  if (freshLimit) {
    return json({
      transcript,
      cacheKey,
      audio: false,
      source: "fallback",
    });
  }

  try {
    const speech = await synthesizeSpeech(transcript);
    if (!speech) {
      await storeVoice(cacheKey, transcript, null, null);
      return json({ transcript, cacheKey, audio: false, source: "fallback" });
    }
    await storeVoice(cacheKey, transcript, speech.audioBase64, speech.mime);
    return json({ transcript, cacheKey, audio: true, source: "elevenlabs" });
  } catch {
    await storeVoice(cacheKey, transcript, null, null);
    return json({ transcript, cacheKey, audio: false, source: "fallback" });
  }
}
