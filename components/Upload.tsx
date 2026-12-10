"use client";

// Pick a file → POST /api/upload → put the returned link into the JSON at `path`.
// The hero portrait goes through <PortraitUploader> instead (background removal first).
import { useState } from "react";
import { openPortraitUploader, toast } from "@/lib/site";
import { useEdit } from "./Edit";

export const IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/avif";

export async function uploadFile(file: Blob, name: string): Promise<string> {
  const body = new FormData();
  body.append("file", file instanceof File ? file : new File([file], name, { type: file.type }));
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
  if (!data.ok || !data.url) throw new Error(data.error || "Upload failed");
  return data.url;
}

export function pickFile(accept: string): Promise<File | null> {
  return new Promise(resolve => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = accept;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}

export function useUpload() {
  const { set } = useEdit();
  const [busy, setBusy] = useState<string | null>(null);

  const upload = async (path: string, accept = IMAGE_TYPES) => {
    if (path === "person.photo") { openPortraitUploader(); return; }
    const file = await pickFile(accept);
    if (!file) return;
    setBusy(path); toast("Uploading…");
    try { set(path, await uploadFile(file, file.name)); toast("Uploaded — press Save changes to keep it"); }
    catch (e) { toast((e as Error).message || "Upload failed — check your connection"); }
    setBusy(null);
  };

  return { upload, busy };
}

/** "Upload" button bound to a JSON path, used in the admin Links panel. */
export function UploadButton({ path, accept, label = "Upload" }: { path: string; accept?: string; label?: string }) {
  const { upload, busy } = useUpload();
  return (
    <button type="button" className="btn btn--ghost admin__up" onClick={() => upload(path, accept)} disabled={busy === path}>
      {busy === path ? "Uploading…" : label}
    </button>
  );
}
