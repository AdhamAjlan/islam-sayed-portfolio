"use client";

import { openCommands } from "@/lib/site";
import { T, useContent } from "./Edit";
import ThemeToggle from "./ThemeToggle";

export default function Nav() {
  const { person, nav } = useContent();
  return (
    <header className="nav">
      <a href="#top" className="brand">
        <span className="mono">{person.firstName[0]}{person.lastName[0]}</span>
        <span className="brand__txt">{person.firstName} {person.lastName} <span>· {person.title}</span></span>
      </a>
      <nav className="nav__links">
        {nav.map((l, i) => <a key={l.href} href={l.href}><T p={`nav.${i}.label`} /></a>)}
      </nav>
      <div className="nav__right">
        <ThemeToggle />
        <button className="nav__cmd" aria-label="Open command menu" onClick={openCommands}>
          <span className="t">Search</span><span className="kbd">Ctrl K</span>
        </button>
        <a href={person.cv} download className="btn">CV ↓</a>
      </div>
    </header>
  );
}
