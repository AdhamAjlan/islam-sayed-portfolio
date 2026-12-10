"use client";

// Floating bar shown only to a logged-in admin: save, edit links, log out.
import { useState } from "react";
import { useEdit, getPath } from "./Edit";
import { toast } from "@/lib/site";

const LINK_FIELDS: [path: string, label: string][] = [
  ["person.email", "Email"],
  ["person.phone", "Phone (shown)"],
  ["person.phoneHref", "Phone link (tel:+20…)"],
  ["person.linkedin", "LinkedIn URL"],
  ["person.cv", "CV file path"],
  ["person.photo", "Hero photo path"],
  ["company.website", "Company website"],
  ["company.facebook", "Company Facebook"],
  ["company.logo", "Company logo path"],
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
      {links && (
        <div className="admin__panel">
          <div className="admin__panel-head"><b>Links &amp; files</b><button onClick={() => setLinks(false)}>✕</button></div>
          {LINK_FIELDS.map(([p, label]) => (
            <label key={p}>
              <small>{label}</small>
              <input value={String(getPath(content, p) ?? "")} onChange={e => set(p, e.target.value)} />
            </label>
          ))}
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
