"use client";

// Page-wide motion: Lenis smooth scroll, in-page anchor scrolling, intro, scroll reveals,
// number counters and the tilt + spotlight on cards.
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { goTo, prefersReducedMotion, setLenis } from "@/lib/site";

export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = prefersReducedMotion();
    const cleanups: (() => void)[] = [];

    // smooth scroll
    if (!reduce) {
      const lenis = new Lenis({ lerp: 0.1 });
      const raf = (t: number) => lenis.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
      cleanups.push(() => { gsap.ticker.remove(raf); lenis.destroy(); setLenis(null); });
    }

    // in-page links
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (href && href.length > 1) { e.preventDefault(); goTo(href); }
    };
    document.addEventListener("click", onClick);
    cleanups.push(() => document.removeEventListener("click", onClick));

    // counters
    document.querySelectorAll<HTMLElement>("[data-count]").forEach(el => {
      const o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true,
        onEnter: () => gsap.to(o, { v: Number(el.dataset.count), duration: 1.8, ease: "power2.out", onUpdate: () => { el.textContent = String(Math.round(o.v)); } }) });
    });

    // tilt + spotlight
    document.querySelectorAll<HTMLElement>(".tilt").forEach(el => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
        gsap.to(el, { rotateY: (x - .5) * 6, rotateX: -(y - .5) * 6, transformPerspective: 1200, duration: .5 });
      };
      const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .8 });
      el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
      cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    });

    // intro + reveals
    const ctx = gsap.context(() => {
      if (reduce) { gsap.set(".rv", { opacity: 1, y: 0 }); return; }
      gsap.from(".h-ln", { yPercent: 110, duration: 1.2, stagger: .1, ease: "power4.out", delay: .15 });
      gsap.from(".h-in", { opacity: 0, y: 18, duration: 1, stagger: .08, ease: "power3.out", delay: .45 });
      gsap.from(".nav", { y: -30, opacity: 0, duration: .9, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>(".rv").forEach(el =>
        gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
    });

    return () => { ctx.revert(); ScrollTrigger.getAll().forEach(t => t.kill()); cleanups.forEach(f => f()); };
  }, []);

  return null;
}
