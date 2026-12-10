"use client";

import { useState } from "react";
import { toast } from "@/lib/site";
import { useContent, useEdit } from "./Edit";
import { MailIcon } from "./Icons";

export default function CopyEmail() {
  const { person } = useContent();
  const { editing } = useEdit();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (editing) return;
    try { await navigator.clipboard.writeText(person.email); } catch {}
    setCopied(true); toast("Email copied");
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button className="c-item" id="copyEmail" onClick={copy}>
      <span className="c-ic"><MailIcon /></span>
      <span><small>Email · click to copy</small><b>{person.email}</b></span>
      <span className="c-arrow">{copied ? "✓" : "⧉"}</span>
    </button>
  );
}
