"use client";

import { useCallback, useRef, useState } from "react";
import {
  monthToDate,
  formatMonthShort,
  type BrushRange,
} from "@/lib/viz/monthUtils";

export type { BrushRange };

type TimeBrushProps = {
  months: string[];
  plotLeft: number;
  plotRight: number;
  plotTop: number;
  plotBottom: number;
  dateToX: (d: Date) => number;
  range: BrushRange;
  onChange: (range: BrushRange) => void;
};

function snapMonth(
  months: string[],
  x: number,
  plotLeft: number,
  dateToX: (d: Date) => number,
): string | null {
  let closest: { month: string; dist: number } | null = null;
  for (const month of months) {
    const mx = dateToX(monthToDate(month));
    const dist = Math.abs(mx - x);
    if (!closest || dist < closest.dist) closest = { month, dist };
  }
  return closest?.month ?? null;
}

export function TimeBrush({
  months,
  plotLeft,
  plotRight,
  plotTop,
  plotBottom,
  dateToX,
  range,
  onChange,
}: TimeBrushProps) {
  const dragging = useRef(false);
  const anchor = useRef<string | null>(null);
  const [draft, setDraft] = useState<BrushRange>(null);
  const active = draft ?? range;

  const x1 = active
    ? dateToX(monthToDate(active.startMonth))
    : plotLeft;
  const x2 = active ? dateToX(monthToDate(active.endMonth)) : plotRight;

  const onDown = useCallback(
    (e: React.PointerEvent<SVGRectElement>) => {
      const svg = e.currentTarget.ownerSVGElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const month = snapMonth(months, x, plotLeft, dateToX);
      if (!month) return;
      dragging.current = true;
      anchor.current = month;
      setDraft({ startMonth: month, endMonth: month });
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [months, plotLeft, dateToX],
  );

  const onMove = useCallback(
    (e: React.PointerEvent<SVGRectElement>) => {
      if (!dragging.current || !anchor.current) return;
      const svg = e.currentTarget.ownerSVGElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const month = snapMonth(months, x, plotLeft, dateToX);
      if (!month) return;
      const start =
        month < anchor.current! ? month : anchor.current!;
      const end = month > anchor.current! ? month : anchor.current!;
      setDraft({ startMonth: start, endMonth: end });
    },
    [months, plotLeft, dateToX],
  );

  const onUp = useCallback(
    (e: React.PointerEvent<SVGRectElement>) => {
      if (!dragging.current) return;
      dragging.current = false;
      if (draft) onChange(draft);
      setDraft(null);
      anchor.current = null;
      e.currentTarget.releasePointerCapture(e.pointerId);
    },
    [draft, onChange],
  );

  return (
    <g>
      {active ? (
        <>
          <rect
            x={Math.min(x1, x2)}
            y={plotTop}
            width={Math.max(2, Math.abs(x2 - x1))}
            height={plotBottom - plotTop}
            fill="#3a5c7614"
            stroke="#3a5c76"
            strokeWidth={1}
            pointerEvents="none"
          />
          <text
            x={(x1 + x2) / 2}
            y={plotTop - 6}
            textAnchor="middle"
            className="fill-text-secondary text-[10px]"
            pointerEvents="none"
          >
            {formatMonthShort(active.startMonth)} –{" "}
            {formatMonthShort(active.endMonth)}
          </text>
        </>
      ) : null}
      <rect
        x={plotLeft}
        y={plotTop}
        width={plotRight - plotLeft}
        height={plotBottom - plotTop}
        fill="transparent"
        style={{ cursor: "crosshair" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
      />
    </g>
  );
}
