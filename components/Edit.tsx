"use client";

// Inline CMS: every visible text is rendered through <T> / <R>. When an admin is logged in,
// those become editable in place and the admin bar saves the whole JSON back to the server.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Content } from "@/lib/content";

type Ctx = { content: Content; editing: boolean; dirty: boolean; set: (path: string, value: unknown) => void; markSaved: () => void; latest: () => Content };
const EditCtx = createContext<Ctx | null>(null);

export const useEdit = () => useContext(EditCtx)!;
export const useContent = () => useContext(EditCtx)!.content;

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj);
}
function setPath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split("."), root = structuredClone(obj) as Record<string, unknown>;
  let o = root;
  keys.slice(0, -1).forEach(k => { o = o[k] as Record<string, unknown>; });
  o[keys[keys.length - 1]] = value;
  return root as T;
}

export function EditProvider({ initial, editing, children }: { initial: Content; editing: boolean; children: React.ReactNode }) {
  const [content, setContent] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const set = useCallback((path: string, value: unknown) => {
    setContent(c => (getPath(c, path) === value ? c : setPath(c, path, value)));
    setDirty(true);
  }, []);
  const markSaved = useCallback(() => setDirty(false), []);
  const latestRef = useRef(content); latestRef.current = content;
  const latest = useCallback(() => latestRef.current, []);

  useEffect(() => {
    if (!editing) return;
    document.documentElement.classList.add("is-editing");
    // clicking text inside links/buttons should edit it, not follow the link
    const stop = (e: MouseEvent) => { if ((e.target as Element).closest?.("[data-edit]")) e.preventDefault(); };
    const warn = (e: BeforeUnloadEvent) => { if (dirtyRef.current) e.preventDefault(); };
    document.addEventListener("click", stop, true);
    addEventListener("beforeunload", warn);
    return () => { document.documentElement.classList.remove("is-editing"); document.removeEventListener("click", stop, true); removeEventListener("beforeunload", warn); };
  }, [editing]);
  const dirtyRef = useRef(dirty); dirtyRef.current = dirty;

  return <EditCtx.Provider value={{ content, editing, dirty, set, markSaved, latest }}>{children}</EditCtx.Provider>;
}

/* ── rich headings: *word* = italic accent, \n = line break ── */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const richHtml = (s: string) => esc(s).split("*").map((part, i) => (i % 2 ? `<em>${part}</em>` : part)).join("").replace(/\n/g, "<br>");
function serialize(el: HTMLElement): string {
  let out = "";
  el.childNodes.forEach(n => {
    if (n.nodeType === 3) out += n.textContent;
    else if (n.nodeName === "BR") out += "\n";
    else if (n.nodeName === "EM" || n.nodeName === "I") out += `*${n.textContent}*`;
    else if (n.nodeName === "DIV" || n.nodeName === "P") out += (out ? "\n" : "") + serialize(n as HTMLElement);
    else out += serialize(n as HTMLElement);
  });
  return out;
}
export function Rich({ text }: { text: string }) {
  return <>{text.split("\n").map((line, li) => (
    <span key={li}>{li > 0 && <br />}{line.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</span>
  ))}</>;
}

type EditableProps = { p: string; rich?: boolean; num?: boolean; as?: "span" | "b" | "p" | "small" | "div"; className?: string };

function Editable({ p, rich, num, as: Tag = "span", className }: EditableProps) {
  const { content, editing, set } = useEdit();
  const raw = getPath(content, p);
  const value = raw == null ? "" : String(raw);
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!editing || !el || document.activeElement === el) return;
    if (rich) el.innerHTML = richHtml(value); else el.textContent = value;
  }, [editing, value, rich]);

  if (!editing) return <Tag className={className}>{rich ? <Rich text={value} /> : value}</Tag>;

  const commit = (el: HTMLElement) => {
    // textContent, not innerText: innerText applies CSS text-transform (e.g. uppercase labels)
    const next = rich ? serialize(el) : (el.textContent ?? "").replace(/\n+$/, "");
    set(p, num ? Number(next.replace(/[^\d.]/g, "")) || 0 : next);
  };
  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={className}
      data-edit={p}
      data-ph="Empty — click to write"
      contentEditable
      suppressContentEditableWarning
      spellCheck
      onBlur={e => commit(e.currentTarget)}
      onKeyDown={e => {
        if (e.key === "Enter" && !rich) { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
        if (e.key === "Escape") (e.currentTarget as HTMLElement).blur();
      }}
      onPaste={e => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
    />
  );
}

/** Plain editable text bound to a JSON path, e.g. <T p="about.text" /> */
export const T = (props: Omit<EditableProps, "rich">) => <Editable {...props} />;
/** Heading with *accent* words and line breaks, e.g. <R p="about.heading" /> */
export const R = (props: Omit<EditableProps, "rich">) => <Editable {...props} rich />;
