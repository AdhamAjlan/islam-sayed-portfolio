"use client";

// Hero particles that morph between a globe, a plane and a compass.
// Particles flee the cursor; a click scatters them and moves to the next shape.
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/site";

const SHAPES = ["The World", "Take-off", "True North"];

type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; s: number; g: boolean };

function drawShape(c: CanvasRenderingContext2D, i: number, cx: number, cy: number, S: number) {
  c.save(); c.translate(cx, cy); c.scale(S / 100, S / 100); c.translate(-50, -50);
  c.fillStyle = c.strokeStyle = "#fff"; c.lineWidth = 2.6;
  if (i === 0) { // globe
    c.beginPath(); c.arc(50, 50, 46, 0, 7); c.stroke();
    [[22, 46], [38, 46]].forEach(([rx, ry]) => { c.beginPath(); c.ellipse(50, 50, rx, ry, 0, 0, 7); c.stroke(); });
    c.beginPath(); c.moveTo(50, 4); c.lineTo(50, 96); c.stroke();
    [[50, 46], [28, 38], [72, 38]].forEach(([y, hw]) => { c.beginPath(); c.moveTo(50 - hw, y); c.lineTo(50 + hw, y); c.stroke(); });
  } else if (i === 1) { // plane
    c.translate(50, 50); c.rotate(Math.PI / 4); c.translate(-50, -50);
    c.beginPath(); c.ellipse(50, 50, 6.5, 44, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(50, 36); c.lineTo(97, 58); c.lineTo(97, 65); c.lineTo(50, 54); c.lineTo(3, 65); c.lineTo(3, 58); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(50, 80); c.lineTo(70, 90); c.lineTo(70, 95); c.lineTo(50, 90); c.lineTo(30, 95); c.lineTo(30, 90); c.closePath(); c.fill();
  } else { // compass
    c.beginPath(); c.arc(50, 50, 46, 0, 7); c.stroke();
    c.beginPath(); c.arc(50, 50, 38, 0, 7); c.lineWidth = 1.2; c.stroke();
    c.beginPath();
    [[50, 4], [57, 43], [96, 50], [57, 57], [50, 96], [43, 57], [4, 50], [43, 43]].forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath(); c.fill();
  }
  c.restore();
}

export default function ParticleGlobe() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [shape, setShape] = useState(0);
  const [label, setLabel] = useState(SHAPES[0]);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const reduce = prefersReducedMotion();
    let W = 0, H = 0, cx = 0, cy = 0, S = 0, idx = 0, raf = 0, rot = 0, visible = true;
    const N = innerWidth < 700 ? 900 : 1700;
    const P: P[] = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: 0, vy: 0, tx: 0, ty: 0, s: Math.random() * 1.4 + .6, g: Math.random() < .14 }));
    const mouse = { x: -9999, y: -9999 };

    const sample = (i: number) => {
      const off = document.createElement("canvas"); off.width = W; off.height = H;
      const o = off.getContext("2d")!; drawShape(o, i, cx, cy, S);
      const d = o.getImageData(0, 0, W, H).data, pts: [number, number][] = [], step = W < 700 ? 4 : 5;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
      return pts;
    };
    const apply = (i: number) => {
      idx = i;
      if (W < 2 || H < 2) return;                    // hidden tab / not laid out yet
      const pts = sample(i); if (!pts.length) return;
      for (const p of P) { const t = pts[(Math.random() * pts.length) | 0]; p.tx = t[0] + (Math.random() - .5) * 2; p.ty = t[1] + (Math.random() - .5) * 2; }
      setShape(i); setFade(true);
      setTimeout(() => { setLabel(SHAPES[i]); setFade(false); }, 250);
    };
    const resize = () => {
      const DPR = Math.min(devicePixelRatio, 2); W = Math.round(cv.clientWidth); H = Math.round(cv.clientHeight);
      if (W < 2 || H < 2) return;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const mobile = W < 860;
      cx = mobile ? W * .5 : W * .72; cy = mobile ? H * .26 : H * .4; S = mobile ? Math.min(W * .8, H * .42) : Math.min(W * .4, H * .68);
      apply(idx);
    };
    resize();
    let rt: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(resize, 150); }); ro.observe(cv);

    const next = () => apply((idx + 1) % SHAPES.length);
    let auto = reduce ? undefined : setInterval(next, 7000);
    const setMouse = (e: PointerEvent | MouseEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    const onClick = (e: MouseEvent) => {
      setMouse(e);
      for (const p of P) { const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) + 1, f = 1800 / (d + 60); p.vx += dx / d * f + (Math.random() - .5) * 6; p.vy += dy / d * f + (Math.random() - .5) * 6; }
      next(); clearInterval(auto); auto = setInterval(next, 7000);
    };
    cv.addEventListener("pointermove", setMouse); cv.addEventListener("pointerleave", onLeave); cv.addEventListener("click", onClick);
    window.addEventListener("site:globe-next", next);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);

    let light = document.documentElement.dataset.theme === "light";
    const mo = new MutationObserver(() => { light = document.documentElement.dataset.theme === "light"; });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      rot += .006;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        const ox = Math.cos(rot + p.ty * .02) * 1.2, oy = Math.sin(rot + p.tx * .02) * 1.2;
        p.vx += (p.tx + ox - p.x) * .045; p.vy += (p.ty + oy - p.y) * .045;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 12000) { const d = Math.sqrt(d2) + .01, f = (110 - d) * .09; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy;
        const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 6);
        ctx.fillStyle = light
          ? (p.g ? `rgba(224,148,0,${.85 + sp * .15})` : `rgba(${5 + sp * 210},${80 + sp * 60},${95 - sp * 90},${.5 + sp * .45})`)
          : (p.g ? `rgba(255,200,74,${.8 + sp * .2})` : `rgba(${190 + sp * 60},${225 - sp * 20},${228 - sp * 150},${.45 + sp * .5})`);
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); clearInterval(auto); clearTimeout(rt); ro.disconnect(); io.disconnect(); mo.disconnect();
      cv.removeEventListener("pointermove", setMouse); cv.removeEventListener("pointerleave", onLeave); cv.removeEventListener("click", onClick);
      window.removeEventListener("site:globe-next", next);
    };
  }, []);

  return (
    <>
      <canvas id="particles" ref={ref} aria-label="Interactive particle globe" />
      <div className="hero__hud h-in">
        <div className="hint">Destination</div>
        <div className="hud__dest" style={{ opacity: fade ? 0 : 1 }}>{label}</div>
        <div className="hud__dots">{SHAPES.map((s, i) => <i key={s} className={i === shape ? "on" : ""} />)}</div>
        <div className="hint hud__hint"><b>Move</b> your cursor · <b>click</b> to change destination</div>
      </div>
    </>
  );
}
