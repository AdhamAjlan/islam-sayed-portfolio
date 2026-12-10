import { NextResponse } from "next/server";
import { checkCredentials, cookieOptions, createToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  const { username = "", password = "" } = ((await req.json().catch(() => ({}))) ?? {}) as { username?: string; password?: string };
  if (!checkCredentials(String(username), String(password))) {
    return NextResponse.json({ ok: false, error: "Wrong username or password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createToken(), cookieOptions);
  return res;
}
