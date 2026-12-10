"use client";

// Floating bar shown only to a logged-in admin: save, edit links, log out.
import { useState } from "react";
import { useEdit, getPath } from "./Edit";
import { toast } from "@/lib/site";
import { UploadButton } from "./Upload";
import PortraitUploader from "./PortraitUploader";

const IMG = "image/png,image/jpeg,image/webp,image/avif";
// [json path, label, accepted upload types (if the field can take a file)]
const LINK_FIELDS: [path: string, label: string, accept?: string][] = [
  ["person.email", "Email"],
  ["person.phone", "Phone (shown)"],
  ["person.phoneHref", "Phone link (tel:+20…)"],
  ["person.linkedin", "LinkedIn URL"],
  ["person.cv", "CV (PDF)", "application/pdf"],
  ["person.photo", "Hero photo", IMG],
  ["company.website", "Company website"],
  ["company.facebook", "Company Facebook"],
  ["company.logo", "Company logo", IMG],
];

export default function AdminBar() {
  const { content, dirty, set, markSaved, latest } = useEdit();
  const [saving, setSaving] = useState(false);
  const [links, setLinks] = useState(false);

  const save = async () => {
    (document.activeElement as HTMLElement | null)?.blur?.();       // commit the field being typed in
    await new Promise(r => setTimeout(r, 30));
    setSaving(true);
    try {
      const res = await fetch("/api/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(latest()) });
      const data = (await res.json()) as { ok: boolean; mode?: string; error?: string };
      if (data.ok) { markSaved(); toast(data.mode === "github" ? "Saved to GitHub — live in about a minute" : "Saved to site.json"); }
      else toast(data.error || "Save failed");
    } catch { toast("Save failed — check your connection"); }
    setSaving(false);
  };

  const logout = async () => {
    if (dirty && !confirm("You have unsaved changes. Log out anyway?")) return;
    await fetch("/api/logout", { method: "POST" });
    location.href = "/";
  };

  return (
    <div className="admin">
      <PortraitUploader />
      {links && (
        <div className="admin__panel">
          <div className="admin__panel-head"><b>Links &amp; files</b><button onClick={() => setLinks(false)}>✕</button></div>
          <label className="admin__file">
            <small>Hero photo style</small>
            <select value={String(getPath(content, "person.photoMode") ?? "cutout")} onChange={e => set("person.photoMode", e.target.value)}>
              <option value="cutout">Cut-out — person steps out of the globe (transparent PNG)</option>
              <option value="card">Card — photo shown as a framed card</option>
            </select>
          </label>
          {LINK_FIELDS.map(([p, label, accept]) => {
            const value = String(getPath(content, p) ?? "");
            return (
              <label key={p} className={accept ? "admin__file" : undefined}>
                <small>{label}</small>
                <span className="admin__row">
                  {accept && accept !== "application/pdf" && value && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="admin__thumb" src={value} alt="" />
                  )}
                  <input value={value} onChange={e => set(p, e.target.value)} />
                  {accept && <UploadButton path={p} accept={accept} />}
                </span>
              </label>
            );
          })}
        </div>
      )}
      <div className="admin__bar">
        <span className="admin__mode"><i className="live" />Edit mode · click any text to change it</span>
        <button className="btn btn--ghost" onClick={() => setLinks(l => !l)}>Links</button>
        <button className="btn btn--gold" onClick={save} disabled={saving || !dirty}>{saving ? "Saving…" : dirty ? "Save changes" : "Saved"}</button>
        <button className="btn btn--ghost" onClick={logout}>Log out</button>
      </div>
    </div>
  );
}
