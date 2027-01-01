import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const WENSEN_COOKIE = "wensen_admin";

export function adminKey(): string {
  return process.env.WENSEN_ADMIN_KEY?.trim() ?? "";
}

export function adminConfigured(): boolean {
  return adminKey().length >= 12;
}

export function adminToken(): string {
  return createHmac("sha256", adminKey()).update("nieuwjaar-wensen-admin").digest("hex");
}

export function safeEqual(left: string, right: string): boolean {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

export function readCookie(request: Request, name: string): string {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export function isAdminRequest(request: Request): boolean {
  if (!adminConfigured()) return false;
  const token = readCookie(request, WENSEN_COOKIE);
  return token !== "" && safeEqual(token, adminToken());
}

export function adminCookie(secure: boolean): string {
  const parts = [
    `${WENSEN_COOKIE}=${adminToken()}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=604800",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearAdminCookie(secure: boolean): string {
  const parts = [`${WENSEN_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}
