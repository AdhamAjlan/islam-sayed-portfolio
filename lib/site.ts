// Small shared client helpers: smooth scrolling, toasts and cross-component events.
import type Lenis from "lenis";

let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => { lenis = l; };
export const getLenis = () => lenis;

export function goTo(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  if (lenis) lenis.scrollTo(el);
  else el.scrollIntoView({ behavior: "smooth" });
}

export const toast = (message: string) => window.dispatchEvent(new CustomEvent("site:toast", { detail: message }));
export const openCommands = () => window.dispatchEvent(new Event("site:cmdk"));
export const openPortraitUploader = () => window.dispatchEvent(new Event("site:portrait"));
export const nextDestination = () => window.dispatchEvent(new Event("site:globe-next"));

export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
