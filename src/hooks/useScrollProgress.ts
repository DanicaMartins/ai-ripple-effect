"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export type ScrollPhase = {
  /** Normalized 0–1 progress through the section */
  progress: number;
  /** Exploration hint opacity */
  hintOpacity: number;
};

export function useScrollProgress(
  sectionRef: RefObject<HTMLElement | null>,
): ScrollPhase {
  const [progress, setProgress] = useState(0);

  const measure = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const scrolled = clamp(-rect.top, 0, scrollable);
    setProgress(scrolled / scrollable);
  }, [sectionRef]);

  useEffect(() => {
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const hintFadeStart = 0.72;

  return {
    progress,
    hintOpacity:
      progress < hintFadeStart
        ? 1
        : Math.max(0, 1 - (progress - hintFadeStart) / (1 - hintFadeStart)),
  };
}
