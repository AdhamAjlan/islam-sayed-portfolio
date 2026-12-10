import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { saveAsset } from "@/lib/content";

// POST /api/upload — multipart form with a "file" field (admin only). Returns { ok, url }.
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "No file" }, { status: 400 });
  const result = await saveAsset(file);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
