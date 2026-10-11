"use client";

import { useEffect, useState } from "react";

/** Affiche un texte dont tous les nombres montent de 0 à leur valeur (ex. « 108–339 », « R+10 »). */
export function CountUpText({ text, duration = 1700, delay = 650 }: { text: string; duration?: number; delay?: number }) {
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let start = 0;
    function tick(now: number) {
      if (!start) start = now + delay;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    // Le premier rendu garde les valeurs finales (HTML serveur, sans JS) ; on repart de zéro au frame suivant.
    frame = requestAnimationFrame(() => {
      setProgress(0);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [duration, delay]);

  return (
    <span className="tabular-nums">
      {text.split(/(\d+)/).map((part) => (/^\d+$/.test(part) ? Math.round(Number(part) * progress) : part))}
    </span>
  );
}
