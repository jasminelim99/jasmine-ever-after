import "server-only";
import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * Interim admin access until Supabase Auth with an admin role is connected (see docs/BACKEND.md).
 * One shared password (ADMIN_PASSWORD) and a signing secret (ADMIN_SESSION_SECRET) on the server;
 * a successful sign-in sets a signed, httpOnly cookie that lasts eight hours.
 */
export const ADMIN_COOKIE = "jea_admin";
const HOURS = 8;

export function adminConfig(): { ready: boolean; missing: string[] } {
  const missing: string[] = [];
  if ((process.env.ADMIN_PASSWORD ?? "").length < 12) missing.push("ADMIN_PASSWORD (12+ characters)");
  if ((process.env.ADMIN_SESSION_SECRET ?? "").length < 32) missing.push("ADMIN_SESSION_SECRET (32+ characters)");
  return { ready: missing.length === 0, missing };
}

const sign = (value: string) => createHmac("sha256", process.env.ADMIN_SESSION_SECRET!).update(value).digest("base64url");
const digest = (value: string) => createHash("sha256").update(value).digest();

export function passwordMatches(attempt: string): boolean {
  if (!adminConfig().ready) return false;
  return timingSafeEqual(digest(attempt), digest(process.env.ADMIN_PASSWORD!));
}

export function newSessionValue(now = Date.now()): { value: string; maxAge: number } {
  const expires = now + HOURS * 3600 * 1000;
  return { value: `${expires}.${sign(`admin.${expires}`)}`, maxAge: HOURS * 3600 };
}

export function isValidSession(value: string | undefined, now = Date.now()): boolean {
  if (!value || !adminConfig().ready) return false;
  const [expires, mac] = value.split(".");
  if (!expires || !mac || !/^\d+$/.test(expires) || Number(expires) < now) return false;
  const expected = Buffer.from(sign(`admin.${expires}`));
  const given = Buffer.from(mac);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function isAdmin(): Promise<boolean> {
  // Always decided per request, never during a prerender.
  await connection();
  return isValidSession((await cookies()).get(ADMIN_COOKIE)?.value);
}
