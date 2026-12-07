"use client";

import { useEffect, useRef } from "react";

export function Count({ value }: { value: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const formatted = value.toLocaleString("id-ID");
  useEffect(() => {
    const el = node.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!el || reduced.matches || !value) return;
    let frame = 0;
    const start = performance.now();
    function tick(now: number) {
      if (!el) return;
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 420);
      el.textContent = Math.round(value * (1 - (1 - t) ** 3)).toLocaleString("id-ID");
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); el.textContent = formatted; };
  }, [formatted, value]);
  return <><span ref={node} aria-hidden="true">{formatted}</span><span className="sr-only">{formatted}</span></>;
}
