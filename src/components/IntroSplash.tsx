"use client";

import { useEffect, useState } from "react";

/** Animation d'ouverture : le logo Verdone se dessine, une fois par session de navigation. */
export function IntroSplash() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("verdone-intro")) return;
      sessionStorage.setItem("verdone-intro", "1");
    } catch {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 3300);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="v-intro" aria-hidden="true" onClick={() => setShow(false)}>
      <div className="v-intro-inner">
        <svg viewBox="0 0 100 100" width="120" height="120">
          <circle className="v-intro-ring" cx="50" cy="50" r="45" fill="#0F2B22" stroke="#D4AF5A" strokeWidth="2.2" pathLength={283} />
          <g className="v-intro-ticks" stroke="#D4AF5A" strokeLinecap="round">
            <g strokeWidth="2.8"><line x1="50" y1="11" x2="50" y2="20" /><line x1="89" y1="50" x2="80" y2="50" /><line x1="50" y1="89" x2="50" y2="80" /><line x1="11" y1="50" x2="20" y2="50" /></g>
            <g strokeWidth="1.8">
              <line x1="69" y1="17" x2="71" y2="13" /><line x1="83" y1="31" x2="87" y2="29" /><line x1="83" y1="69" x2="87" y2="71" /><line x1="69" y1="83" x2="71" y2="87" />
              <line x1="31" y1="83" x2="29" y2="87" /><line x1="17" y1="69" x2="13" y2="71" /><line x1="17" y1="31" x2="13" y2="29" /><line x1="31" y1="17" x2="29" y2="13" />
            </g>
          </g>
          <polygon className="v-intro-hand1" points="50,50 74,24 63,46" fill="#3DBE4A" />
          <polygon className="v-intro-hand2" points="50,50 62,53 71,76" fill="#0A2418" stroke="#D4AF5A" strokeWidth="1" />
        </svg>
        <span className="v-intro-word">VERDONE</span>
        <span className="v-intro-line" />
      </div>
    </div>
  );
}
