"use client";

// Islam's cut-out portrait standing in front of the globe, with a flight ring
// that passes behind him and in front of him. Tilts in 3D with the cursor.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useContent, useEdit } from "./Edit";
import { useUpload } from "./Upload";
import { prefersReducedMotion } from "@/lib/site";

const ARROW = "M8 0 L-5 -5 L-2.5 0 L-5 5 Z";

export default function HeroPerson() {
  const { person } = useContent();
  const { editing } = useEdit();
  const { upload, busy } = useUpload();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const opBack = useRef<SVGPathElement>(null);
  const opFront = useRef<SVGPathElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [hasImg, setHasImg] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  // a new photo (e.g. just uploaded) gets a fresh chance to load
  const [src, setSrc] = useState(person.photo);
  if (src !== person.photo) { setSrc(person.photo); setHasImg(false); setImgFailed(false); }
  // a cached image can finish loading before React attaches onLoad — check after hydration
  useEffect(() => { const el = img.current; if (el?.complete) el.naturalWidth ? setHasImg(true) : setImgFailed(true); }, [src]);

  useEffect(() => {
    const reduce = prefersReducedMotion();
    let mx = 0, my = 0, rx = 0, ry = 0, a = 0, raf = 0, visible = true;
    const onMove = (e: PointerEvent) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    addEventListener("pointermove", onMove);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(root.current!);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      rx += (mx - rx) * .06; ry += (my - ry) * .06;
      stage.current!.style.transform = `rotateY(${rx * 10}deg) rotateX(${-ry * 6}deg) translate3d(${rx * 18}px, ${ry * 10}px, 0)`;
      if (!reduce) a += .012;
      const x = Math.cos(a) * 280, y = Math.sin(a) * 62, front = Math.sin(a) > 0;
      const deg = Math.atan2(Math.cos(a) * 62, -Math.sin(a) * 280) * 180 / Math.PI;
      const tf = `translate(${x} ${y}) rotate(${deg}) scale(${front ? 1.6 : 1.1})`;
      opFront.current!.setAttribute("transform", tf); opBack.current!.setAttribute("transform", tf);
      opFront.current!.style.opacity = front ? "1" : "0"; opBack.current!.style.opacity = front ? "0" : ".7";
    };
    tick();
    const intro = reduce ? null : gsap.fromTo(root.current, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.6, ease: "power3.out", delay: .3 });

    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); io.disconnect(); intro?.revert(); };
  }, []);

  return (
    <div className={`person${hasImg ? " has-img" : ""}${person.photoMode === "card" ? " person--card" : ""}`} ref={root} aria-hidden="true">
      <div className="person__stage" ref={stage}>
        <div className="person__glow" />
        <svg className="orbit orbit--back" viewBox="-300 -80 600 160" preserveAspectRatio="none">
          <g transform="rotate(-10)"><path d="M -280 0 A 280 62 0 0 1 280 0" /><path className="op" ref={opBack} d={ARROW} /></g>
        </svg>
        <div className="person__fig">
          <svg className="person__sil" viewBox="0 0 400 520" fill="none">
            <defs><linearGradient id="silG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b7e8b" /><stop offset="1" stopColor="#0a3f4a" /></linearGradient></defs>
            <path fill="url(#silG)" d="M200 70c48 0 82 38 82 92 0 44-22 82-50 96v26c60 12 128 44 146 110l14 126H8l14-126c18-66 86-98 146-110v-26c-28-14-50-52-50-96 0-54 34-92 82-92z" />
          </svg>
          {!imgFailed && src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={img} key={src} src={src} alt="" onLoad={() => setHasImg(true)} onError={() => setImgFailed(true)} />
          )}
        </div>
        <svg className="orbit orbit--front" viewBox="-300 -80 600 160" preserveAspectRatio="none">
          <g transform="rotate(-10)"><path d="M 280 0 A 280 62 0 0 1 -280 0" /><path className="op" ref={opFront} d={ARROW} /></g>
        </svg>
        <div className="person__hint">Portrait · transparent PNG</div>
      </div>
      {editing && (
        <button type="button" className="btn btn--gold person__upload" onClick={() => upload("person.photo")} disabled={busy === "person.photo"}>
          {busy === "person.photo" ? "Uploading…" : hasImg ? "Change photo" : "Upload photo"}
        </button>
      )}
    </div>
  );
}
