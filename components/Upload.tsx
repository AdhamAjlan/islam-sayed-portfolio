"use client";

// Pick a file → POST /api/upload → put the returned link into the JSON at `path`.
import { useState } from "react";
import { toast } from "@/lib/site";
import { useEdit } from "./Edit";

export function useUpload() {
  const { set } = useEdit();
  const [busy, setBusy] = useState<string | null>(null);

  const upload = (path: string, accept = "image/png,image/jpeg,image/webp,image/avif") => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = accept;
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setBusy(path); toast("Uploading…");
      try {
        const body = new FormData(); body.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
        if (data.ok && data.url) { set(path, data.url); toast("Uploaded — press Save changes to keep it"); }
        else toast(data.error || "Upload failed");
      } catch { toast("Upload failed — check your connection"); }
      setBusy(null);
    };
    input.click();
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
