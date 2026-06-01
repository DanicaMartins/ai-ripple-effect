"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export type BridgeScrollPhase = {
  progress: number;
  chatOpacity: number;
};

const CHAT_START = 0.12;
const CHAT_END = 0.55;

function lerpPhase(
  progress: number,
  start: number,
  end: number,
): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

/** Scroll progress for the short job-bridge stack layer (~100vh runway). */
export function useBridgeScrollProgress(
  sectionRef: RefObject<HTMLElement | null>,
): BridgeScrollPhase {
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

  return {
    progress,
    chatOpacity: lerpPhase(progress, CHAT_START, CHAT_END),
  };
}
