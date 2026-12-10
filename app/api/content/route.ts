import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { isContent, readContent, saveContent } from "@/lib/content";

// GET /api/content — the site's content as JSON (public; it's what the site shows anyway)
export async function GET() {
  return NextResponse.json(await readContent());
}

// PUT /api/content — replace the content (admin only)
export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });
  const body: unknown = await req.json().catch(() => null);
  if (!isContent(body)) return NextResponse.json({ ok: false, error: "Invalid content" }, { status: 400 });
  const result = await saveContent(body);
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
