"use client";

import { useState } from "react";
import { R, T, useContent } from "./Edit";

export default function Principles() {
  const { principles } = useContent();
  const [open, setOpen] = useState(0);
  return (
    <section className="principles" id="principles">
      <div className="wrap">
        <span className="label rv"><i className="dot" /><T p="principles.label" /></span>
        <R as="div" className="h2 rv" p="principles.heading" />
        <div className="pr-list">
          {principles.items.map((p, i) => (
            <div className={`pr rv${open === i ? " open" : ""}`} key={i}>
              <div className="pr__head" role="button" tabIndex={0} aria-expanded={open === i}
                onClick={e => { if (!(e.target as Element).closest("[data-edit]")) setOpen(open === i ? -1 : i); }}
                onKeyDown={e => { if (e.key === "Enter" && !(e.target as Element).closest("[data-edit]")) setOpen(open === i ? -1 : i); }}>
                <span className="pr__n">{String(i + 1).padStart(2, "0")}</span>
                <T className="pr__t" p={`principles.items.${i}.title`} />
                <span className="pr__ic">+</span>
              </div>
              <div className="pr__body"><div><T as="p" p={`principles.items.${i}.text`} /></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
