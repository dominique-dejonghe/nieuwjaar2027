import { createHash } from "node:crypto";
import { sql } from "./db";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function refuseCrossSite(request: Request): Response | null {
  if (request.method === "GET" || request.method === "HEAD") return null;
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return json({ error: "Deze aanvraag komt niet van de campagnepagina." }, 403);
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    return json({ error: "Deze aanvraag komt niet van de campagnepagina." }, 403);
  }
  return null;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "local";
}

export async function rateLimit(
  request: Request,
  bucket: string,
  limit: number,
): Promise<Response | null> {
  const ipHash = createHash("sha256").update(clientIp(request)).digest("hex").slice(0, 32);
  const windowStart = new Date();
  windowStart.setUTCMinutes(0, 0, 0);
  const rows = await sql<{ hits: number }>(
    `insert into rate_limits (bucket, ip_hash, window_start, hits)
     values ($1, $2, $3, 1)
     on conflict (bucket, ip_hash, window_start)
     do update set hits = rate_limits.hits + 1
     returning hits`,
    [bucket, ipHash, windowStart.toISOString()],
  );
  if ((rows[0]?.hits ?? 1) > limit) {
    return json({ error: "Even geduld. Probeer het over een uurtje opnieuw." }, 429);
  }
  return null;
}

export function webhookTarget(): URL | null {
  const raw = process.env.SYSTEME_WEBHOOK_URL?.trim() ?? "";
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.")
    ) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}
