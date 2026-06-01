"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { area, line, scaleLinear } from "d3";
import {
  formatMonthShort,
  monthToDate,
  type BrushRange,
} from "@/lib/viz/monthUtils";

export type { BrushRange };

type BrushStripProps = {
  months: string[];
  values: number[];
  plotLeft: number;
  width: number;
  dateToX: (d: Date) => number;
  range: BrushRange;
  onChange: (range: BrushRange) => void;
  height?: number;
  label?: string;
};

function snapMonth(
  months: string[],
  svgX: number,
  dateToX: (d: Date) => number,
): string | null {
  let closest: { month: string; dist: number } | null = null;
  for (const month of months) {
    const mx = dateToX(monthToDate(month));
    const dist = Math.abs(mx - svgX);
    if (!closest || dist < closest.dist) closest = { month, dist };
  }
  return closest?.month ?? null;
}

/** Bottom navigator strip — drag to filter a month range without blocking the main chart. */
export function BrushStrip({
  months,
  values,
  plotLeft,
  width,
  dateToX,
  range,
  onChange,
  height = 44,
  label = "Drag to filter months",
}: BrushStripProps) {
  const plotRight = width - 16;
  const dragging = useRef(false);
  const anchor = useRef<string | null>(null);
  const [draft, setDraft] = useState<BrushRange>(null);
  const active = draft ?? range;

  const data = useMemo(
    () => months.map((month, i) => ({ month, value: values[i] ?? 0 })),
    [months, values],
  );

  const yMax = useMemo(
    () => Math.max(1, ...data.map((d) => d.value)),
    [data],
  );

  const yScale = useMemo(
    () => scaleLinear().domain([0, yMax]).range([height - 8, 6]),
    [yMax, height],
  );

  const miniArea = useMemo(() => {
    const gen = area<{ month: string; value: number }>()
      .x((d) => dateToX(monthToDate(d.month)))
      .y0(height - 6)
      .y1((d) => yScale(d.value));
    return gen(data) ?? "";
  }, [data, dateToX, yScale, height]);

  const miniLine = useMemo(() => {
    const gen = line<{ month: string; value: number }>()
      .x((d) => dateToX(monthToDate(d.month)))
      .y((d) => yScale(d.value));
    return gen(data) ?? "";
  }, [data, dateToX, yScale]);

  const x1 = active
    ? dateToX(monthToDate(active.startMonth))
    : plotLeft;
  const x2 = active
    ? dateToX(monthToDate(active.endMonth))
    : plotRight;

  const onDown = useCallback(
    (e: React.PointerEvent<SVGRectElement>) => {
      const svg = e.currentTarget.ownerSVGElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const svgX = e.clientX - rect.left;
      const month = snapMonth(months, svgX, dateToX);
      if (!month) return;
      dragging.current = true;
      anchor.current = month;
      setDraft({ startMonth: month, endMonth: month });
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [months, dateToX],
  );

  const onMove = useCallback(
    (e: React.PointerEvent<SVGRectElement>) => {
      if (!dragging.current || !anchor.current) return;
      const svg = e.currentTarget.ownerSVGElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const svgX = e.clientX - rect.left;
      const month = snapMonth(months, svgX, dateToX);
      if (!month) return;
      const start =
        month < anchor.current! ? month : anchor.current!;
      const end = month > anchor.current! ? month : anchor.current!;
      setDraft({ startMonth: start, endMonth: end });
    },
    [months, dateToX],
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

  const clearRange = () => onChange(null);

  return (
    <div className="mt-2 border-t border-border pt-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-[10px] text-text-muted">{label}</p>
        {active ? (
          <button
            type="button"
            onClick={clearRange}
            className="text-[10px] text-text-secondary underline-offset-2 hover:underline"
          >
            Clear ({formatMonthShort(active.startMonth)}–
            {formatMonthShort(active.endMonth)})
          </button>
        ) : null}
      </div>
      <svg width={width} height={height + 4} className="touch-none">
        <path d={miniArea} fill="#3a5c7612" />
        <path d={miniLine} fill="none" stroke="#3a5c76" strokeWidth={1} />
        {active ? (
          <rect
            x={Math.min(x1, x2)}
            y={4}
            width={Math.max(2, Math.abs(x2 - x1))}
            height={height - 8}
            fill="#3a5c7620"
            stroke="#3a5c76"
            strokeWidth={1}
            pointerEvents="none"
          />
        ) : null}
        <rect
          x={plotLeft}
          y={0}
          width={plotRight - plotLeft}
          height={height}
          fill="transparent"
          style={{ cursor: "crosshair" }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
        />
      </svg>
    </div>
  );
}
