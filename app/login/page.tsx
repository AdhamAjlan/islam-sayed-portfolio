"use client";

import { useState } from "react";

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: f.get("username"), password: f.get("password") }),
    }).catch(() => null);
    if (res?.ok) { location.href = "/"; return; }
    setError("Wrong username or password");
    setBusy(false);
  };

  return (
    <main className="login">
      <div className="ambient" />
      <form className="login__card" onSubmit={submit}>
        <span className="label"><i className="dot" />Content editor</span>
        <h1>Sign <em>in.</em></h1>
        <label><small>Username</small><input name="username" autoComplete="username" required autoFocus /></label>
        <label><small>Password</small><input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="login__err">{error}</p>}
        <button className="btn btn--gold" disabled={busy}>{busy ? "Signing in…" : "Sign in →"}</button>
        <a href="/" className="hint">← Back to the site</a>
      </form>
    </main>
  );
}
