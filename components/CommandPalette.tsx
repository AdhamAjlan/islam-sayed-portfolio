"use client";

// Ctrl/⌘ K menu to jump to sections or run quick actions, plus the shared toast.
import { useEffect, useMemo, useRef, useState } from "react";
import { useContent } from "./Edit";
import { getLenis, goTo, nextDestination, toast } from "@/lib/site";

type Cmd = [label: string, kind: string, run: () => void];

const commands = (email: string, cv: string, name: string): Cmd[] => [
  ["Go to About", "Section", () => goTo("#about")],
  ["Viora Travel — company profile", "Section", () => goTo("#company")],
  ["Corporate clients", "Section", () => goTo("#clients")],
  ["Fly the Journey", "Section", () => goTo("#journey")],
  ["Experience at Travco", "Section", () => goTo("#experience")],
  ["Leadership Principles", "Section", () => goTo("#principles")],
  ["Capabilities", "Section", () => goTo("#caps")],
  [`Contact ${name}`, "Section", () => goTo("#contact")],
  ["Copy email address", "Action", async () => { try { await navigator.clipboard.writeText(email); } catch {} toast("Email copied"); }],
  ["Download CV (PDF)", "Action", () => { const a = document.createElement("a"); a.href = cv; a.download = ""; a.click(); }],
  ["Change hero destination", "Play", () => { goTo("#top"); nextDestination(); }],
  ["Back to top", "Navigate", () => goTo("#top")],
];

export default function CommandPalette() {
  const { person } = useContent();
  const COMMANDS = useMemo(() => commands(person.email, person.cv, `${person.firstName} ${person.lastName}`), [person]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => COMMANDS.filter(c => c[0].toLowerCase().includes(q.toLowerCase().trim())), [q, COMMANDS]);

  const show = () => { setQ(""); setSel(0); setOpen(true); };
  const close = () => setOpen(false);
  const run = (i: number) => { const c = filtered[i]; if (!c) return; close(); setTimeout(c[2], 60); };

  useEffect(() => {
    const l = getLenis();
    if (open) { l?.stop(); setTimeout(() => input.current?.focus(), 20); } else l?.start();
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(o => { if (!o) { setQ(""); setSel(0); } return !o; }); }
      else if (e.key === "Escape") close();
    };
    let tt: ReturnType<typeof setTimeout>;
    const onToast = (e: Event) => { setMsg((e as CustomEvent<string>).detail); clearTimeout(tt); tt = setTimeout(() => setMsg(null), 1800); };
    addEventListener("keydown", onKey);
    addEventListener("site:cmdk", show);
    addEventListener("site:toast", onToast);
    return () => { removeEventListener("keydown", onKey); removeEventListener("site:cmdk", show); removeEventListener("site:toast", onToast); clearTimeout(tt); };
  }, []);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (!filtered.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSel(s => (s + 1) % filtered.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel(s => (s - 1 + filtered.length) % filtered.length); }
    if (e.key === "Enter") run(Math.min(sel, filtered.length - 1));
  };

  return (
    <>
      <div className={`cmdk${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-label="Command menu" onClick={e => { if (e.target === e.currentTarget) close(); }}>
        {open && (
          <div className="cmdk__box">
            <input ref={input} className="cmdk__in" placeholder="Where to? Type a command…" autoComplete="off"
              value={q} onChange={e => { setQ(e.target.value); setSel(0); }} onKeyDown={onInputKey} />
            <div className="cmdk__list">
              {filtered.length ? filtered.map((c, i) => (
                <button key={c[0]} className={`cmdk__item${i === sel ? " on" : ""}`} onClick={() => run(i)} onMouseEnter={() => setSel(i)}>
                  {c[0]}<span>{c[1]}</span>
                </button>
              )) : <div className="cmdk__item">No results</div>}
            </div>
          </div>
        )}
      </div>
      <div className={`toast${msg ? " show" : ""}`}>{msg}</div>
    </>
  );
}
