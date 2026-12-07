"use client";

import { useEffect } from "react";

export function MotionEffects() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px)");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          if (!reduced.matches) entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.04 });
    document.querySelectorAll("[data-reveal]").forEach(node => observer.observe(node));

    let frame = 0;
    let active: HTMLElement | null = null;
    let pointer: PointerEvent | null = null;
    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      active?.style.removeProperty("--pointer-x");
      active?.style.removeProperty("--pointer-y");
      active = null;
    }
    function render() {
      frame = 0;
      if (!pointer || !(pointer.target instanceof Element)) return;
      const region = pointer.target.closest<HTMLElement>("[data-spotlight], [data-magnetic], .hero-art");
      const target = region?.querySelector<HTMLElement>("[data-parallax]") ?? region;
      if (target !== active) clear();
      if (!region || !target) return;
      active = target;
      const bounds = region.getBoundingClientRect();
      const x = pointer.clientX - bounds.left;
      const y = pointer.clientY - bounds.top;
      if (region.hasAttribute("data-spotlight")) {
        active.style.setProperty("--pointer-x", x + "px");
        active.style.setProperty("--pointer-y", y + "px");
      } else {
        const travel = target.hasAttribute("data-parallax") ? 11 : 6;
        active.style.setProperty("--pointer-x", (x / bounds.width - 0.5) * travel + "px");
        active.style.setProperty("--pointer-y", (y / bounds.height - 0.5) * travel + "px");
      }
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      pointer = event;
      if (!frame) frame = requestAnimationFrame(render);
    }
    function configure() {
      clear();
      document.removeEventListener("pointermove", move);
      if (desktop.matches && !reduced.matches) document.addEventListener("pointermove", move, { passive: true });
    }
    configure();
    desktop.addEventListener("change", configure);
    reduced.addEventListener("change", configure);
    document.documentElement.addEventListener("pointerleave", clear);
    return () => {
      clear();
      observer.disconnect();
      desktop.removeEventListener("change", configure);
      reduced.removeEventListener("change", configure);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", clear);
    };
  }, []);
  return null;
}
