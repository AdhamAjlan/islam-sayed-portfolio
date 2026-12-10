"use client";

// Sticky "flight route": a plane flies along the path as you scroll and each stop swaps in.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { R, T, useContent } from "./Edit";

const ROUTE = "M 20 90 C 180 10, 300 10, 400 60 S 640 120, 760 50 S 930 20, 980 40";
const pad = (n: number) => String(n).padStart(2, "0");

export default function Journey() {
  const { journey: j } = useContent();
  const journey = j.stops;
  const section = useRef<HTMLElement>(null);
  const base = useRef<SVGPathElement>(null);
  const prog = useRef<SVGPathElement>(null);
  const plane = useRef<SVGPathElement>(null);
  const [dots, setDots] = useState<{ x: number; y: number }[]>([]);
  const [active, setActive] = useState(0);   // stop the plane has reached
  const [shown, setShown] = useState(0);     // stop whose text is on screen
  const [out, setOut] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const path = base.current!, L = path.getTotalLength();
    setDots(journey.map((_, i) => { const p = path.getPointAtLength(i / (journey.length - 1) * L); return { x: p.x, y: p.y }; }));
    prog.current!.style.strokeDasharray = String(L);

    const setFlight = (p: number) => {
      const len = p * L, pt = path.getPointAtLength(len), pt2 = path.getPointAtLength(Math.min(L, len + 2));
      const a = len >= L - 2 ? 0 : Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      plane.current!.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${a}) scale(1.4)`);
      prog.current!.style.strokeDashoffset = String(L - len);
      setActive(Math.min(journey.length - 1, Math.round(p * (journey.length - 1))));
    };
    setFlight(0);
    const st = ScrollTrigger.create({ trigger: section.current, start: "top top", end: "bottom bottom", onUpdate: s => setFlight(s.progress) });
    return () => st.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // fade the old stop out, then bring the new one in
  useEffect(() => {
    if (active === shown) return;
    setOut(true);
    const t = setTimeout(() => { setShown(active); setOut(false); }, 230);
    return () => clearTimeout(t);
  }, [active, shown]);

  const s = journey[shown];
  return (
    <section className="journey" id="journey" ref={section}>
      <div className="journey__sticky">
        <div className="wrap">
          <div className="journey__head">
            <div><span className="label"><i className="dot" /><T p="journey.label" /></span><R as="div" className="h2" p="journey.heading" /></div>
            <div className="hint"><T p="journey.hint" /> · <span>{pad(active + 1)} / {pad(journey.length)}</span></div>
          </div>
          <div className="route">
            <svg viewBox="0 0 1000 120" preserveAspectRatio="none">
              <path ref={base} className="base" d={ROUTE} />
              <path ref={prog} className="prog" d={ROUTE} />
              <g>
                {dots.map((d, i) => (
                  <g key={i}>
                    <circle className={`stopdot${i <= active ? " on" : ""}`} r="6" cx={d.x} cy={d.y} />
                    <text x={d.x} y={d.y + (i % 2 ? -16 : 26)} textAnchor="middle">{pad(i + 1)}</text>
                  </g>
                ))}
              </g>
              <path ref={plane} className="plane" d="M10 0 L-6 -6 L-3 0 L-6 6 Z" />
            </svg>
          </div>
          <div className="step">
            <div className={`step__n step-anim${out ? " out" : ""}`}>{pad(shown + 1)}<small><T p={`journey.stops.${shown}.code`} /></small></div>
            <div className={`step-anim${out ? " out" : ""}`}><T as="div" className="step__y" p={`journey.stops.${shown}.year`} /><T as="div" className="step__t" p={`journey.stops.${shown}.title`} /></div>
            <div className={`step-anim${out ? " out" : ""}`}>
              <T as="p" className="step__d" p={`journey.stops.${shown}.text`} />
              <div className="step__tags">{s.tags.map((_, k) => <T className="chip" key={`${shown}-${k}`} p={`journey.stops.${shown}.tags.${k}`} />)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
