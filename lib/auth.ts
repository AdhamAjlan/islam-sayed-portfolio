import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "cms_session";
const MAX_AGE = 60 * 60 * 8; // 8 hours

// Defaults are admin / admin — override with ADMIN_USER, ADMIN_PASS and SESSION_SECRET in production.
const USER = () => process.env.ADMIN_USER || "admin";
const PASS = () => process.env.ADMIN_PASS || "admin";
const SECRET = () => process.env.SESSION_SECRET || "dev-only-secret-change-me";

const sign = (data: string) => createHmac("sha256", SECRET()).update(data).digest("base64url");

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const checkCredentials = (u: string, p: string) => same(u, USER()) && same(p, PASS());

export function createToken() {
  const payload = Buffer.from(JSON.stringify({ u: USER(), exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token?: string) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !same(sig, sign(payload))) return false;
  try { return (JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number }).exp > Date.now(); }
  catch { return false; }
}

export async function isAdmin() {
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}

export const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE };
