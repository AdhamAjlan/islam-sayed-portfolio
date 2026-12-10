"use client";

// Custom cursor: a small plane that banks toward the direction of travel, with a trailing dot.
import { useEffect, useRef } from "react";
import { PlaneIcon } from "./Icons";

export default function PlaneCursor() {
  const plane = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pc = plane.current!, tr = trail.current!, html = document.documentElement;
    html.classList.add("has-plane");
    const m = { x: innerWidth / 2, y: innerHeight / 2 }, c = { ...m }, t = { ...m };
    let heading = 45, raf = 0;
    const onMove = (e: PointerEvent) => { m.x = e.clientX; m.y = e.clientY; pc.classList.add("on"); };
    const onLeave = () => pc.classList.remove("on");
    const onOver = (e: PointerEvent) => pc.classList.toggle("hover", !!(e.target as Element).closest?.("a, button, .tilt, .pr__head"));
    addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerover", onOver);

    const fly = () => {
      const px = c.x, py = c.y;
      c.x += (m.x - c.x) * .3; c.y += (m.y - c.y) * .3;
      t.x += (c.x - t.x) * .12; t.y += (c.y - t.y) * .12;
      const vx = c.x - px, vy = c.y - py;
      if (vx * vx + vy * vy > .5) {
        const target = Math.atan2(vy, vx) * 180 / Math.PI + 90;        // svg plane points up
        heading += (((target - heading) % 360 + 540) % 360 - 180) * .16; // shortest turn
      }
      pc.style.transform = `translate(${c.x}px, ${c.y}px) rotate(${heading}deg)`;
      tr.style.opacity = String(Math.min(.6, Math.hypot(c.x - t.x, c.y - t.y) / 40));
      tr.style.transform = `translate(${t.x}px, ${t.y}px)`;
      raf = requestAnimationFrame(fly);
    };
    fly();

    return () => {
      cancelAnimationFrame(raf); html.classList.remove("has-plane");
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);

  return (
    <>
      <div className="plane-trail" ref={trail} />
      <div className="plane-cursor" ref={plane}><PlaneIcon /></div>
    </>
  );
}
