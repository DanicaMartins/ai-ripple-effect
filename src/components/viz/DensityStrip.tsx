"use client";

import { useMemo } from "react";
import { scaleLinear } from "d3";
import { monthToDate } from "@/lib/viz/monthUtils";

type DensityStripProps = {
  months: string[];
  values: number[];
  width: number;
  plotLeft: number;
  plotRight: number;
  height?: number;
  color?: string;
  dateToX: (d: Date) => number;
  highlightMonth?: string | null;
};

export function DensityStrip({
  months,
  values,
  width,
  plotLeft,
  plotRight,
  height = 48,
  color = "#3a5c76",
  dateToX,
  highlightMonth,
}: DensityStripProps) {
  const max = Math.max(...values, 1);
  const yScale = useMemo(
    () => scaleLinear().domain([0, max]).range([height - 4, 4]),
    [max, height],
  );

  const barWidth = Math.max(
    2,
    (plotRight - plotLeft) / Math.max(months.length, 1) - 1,
  );

  return (
    <svg width={width} height={height} className="block" aria-hidden>
      {months.map((month, i) => {
        const v = values[i] ?? 0;
        const x = dateToX(monthToDate(month)) - barWidth / 2;
        const barH = height - 4 - yScale(v);
        const isHi = highlightMonth === month;
        return (
          <rect
            key={month}
            x={x}
            y={yScale(v)}
            width={barWidth}
            height={barH}
            fill={color}
            opacity={isHi ? 0.85 : 0.35}
            rx={1}
          />
        );
      })}
    </svg>
  );
}
