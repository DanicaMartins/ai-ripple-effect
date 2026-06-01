"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type ChartCanvasProps = {
  title?: string;
  subtitle?: string;
  hint?: string;
  minHeight?: number;
  children: (width: number) => ReactNode;
};

export function ChartCanvas({
  title,
  subtitle,
  hint,
  minHeight = 360,
  children,
}: ChartCanvasProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative w-full" style={{ minHeight }}>
      {(title || subtitle || hint) && (
        <header className="mb-4">
          {title ? (
            <h3 className="font-serif text-lg text-text-primary">{title}</h3>
          ) : null}
          {subtitle ? (
            <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
          ) : null}
          {hint ? (
            <p className="mt-1 text-[11px] text-text-muted">{hint}</p>
          ) : null}
        </header>
      )}
      {children(width)}
    </div>
  );
}
