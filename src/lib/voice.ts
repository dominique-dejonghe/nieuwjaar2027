import { createHash } from "node:crypto";
import { sql } from "./db";
import { cleanName, isGroep, isJackpot, type Groep, type Jackpot } from "./campaign";

const JACKPOT_LINE: Record<Jackpot, string> = {
  grote: "Volle bak, jouw kersen.",
  versneller: "Twee kersen, en een duw.",
  doorbraak: "Eén gewoonte zet 2027 in beweging.",
};

const GROEP_LINE: Record<Groep, string> = {
  vrienden: "Van mij, geen nieuwsbrief.",
  kennissen: "Iets persoonlijkers dan gewoonlijk.",
  zakelijk: "Geen standaard eindejaarsmail.",
};

export function composeVoice(input: {
  naam?: string;
  groep?: string;
  jackpot?: string;
}): string {
  const naam = cleanName(input.naam).split(" ")[0] || "vriend";
  const groep = input.groep && isGroep(input.groep) ? input.groep : "kennissen";
  const jackpot = input.jackpot && isJackpot(input.jackpot) ? input.jackpot : null;
  const text = [
    `Dag ${naam}.`,
    "Geen standaard nieuwjaarskaart dit jaar.",
    GROEP_LINE[groep],
    jackpot ? JACKPOT_LINE[jackpot] : "Draai gerust de kersenautomaat.",
    "Iedereen die met AI aan de slag gaat, wint.",
    "In 2027 wil ik mensen leren werken met AI, want dit maakt het verschil.",
    "Grok Bot is daar de ideale partner voor.",
    "Meer op ikgeloofinjou.be.",
  ].join(" ");
  return text;
}

export function voiceCacheKey(naam: string, groep: string, jackpot: string, transcript: string): string {
  return createHash("sha256")
    .update(`${naam}|${groep}|${jackpot}|${transcript}|eleven_multilingual_v2`)
    .digest("hex");
}

export function elevenLabsReady(): boolean {
  return Boolean(process.env.ELEVENLABS_API_KEY?.trim() && process.env.ELEVENLABS_VOICE_ID?.trim());
}

export async function readCachedVoice(cacheKey: string) {
  const rows = await sql<{ transcript: string; audio_base64: string | null; mime: string | null }>(
    "select transcript, audio_base64, mime from voice_cache where cache_key = $1",
    [cacheKey],
  );
  return rows[0] ?? null;
}

export async function storeVoice(
  cacheKey: string,
  transcript: string,
  audioBase64: string | null,
  mime: string | null,
) {
  await sql(
    `insert into voice_cache (cache_key, transcript, audio_base64, mime)
     values ($1, $2, $3, $4)
     on conflict (cache_key) do update
       set transcript = excluded.transcript,
           audio_base64 = coalesce(excluded.audio_base64, voice_cache.audio_base64),
           mime = coalesce(excluded.mime, voice_cache.mime)`,
    [cacheKey, transcript, audioBase64, mime],
  );
}

export async function synthesizeSpeech(transcript: string): Promise<{ audioBase64: string; mime: string } | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim() ?? "";
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim() ?? "";
  if (!apiKey || !voiceId) return null;
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "xi-api-key": apiKey,
        accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: transcript,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.46,
          similarity_boost: 0.78,
          style: 0.2,
          use_speaker_boost: true,
        },
      }),
    },
  );
  if (!response.ok) {
    throw new Error("stem_mislukt");
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < 200 || buffer.byteLength > 1_500_000) {
    throw new Error("stem_ongeldig");
  }
  return { audioBase64: buffer.toString("base64"), mime: "audio/mpeg" };
}
