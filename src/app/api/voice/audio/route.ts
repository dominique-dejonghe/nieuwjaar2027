import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key")?.trim() ?? "";
  if (!/^[a-f0-9]{64}$/.test(key)) {
    return new Response("Niet gevonden", { status: 404 });
  }
  const rows = await sql<{ audio_base64: string | null; mime: string | null }>(
    "select audio_base64, mime from voice_cache where cache_key = $1",
    [key],
  );
  const row = rows[0];
  if (!row?.audio_base64) {
    return new Response("Niet gevonden", { status: 404 });
  }
  const bytes = Buffer.from(row.audio_base64, "base64");
  return new Response(bytes, {
    headers: {
      "content-type": row.mime || "audio/mpeg",
      "cache-control": "private, max-age=86400",
    },
  });
}
