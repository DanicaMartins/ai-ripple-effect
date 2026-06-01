"use client";

import { monthToDate } from "@/lib/viz/monthUtils";

type CrosshairScrubberProps = {
  month: string | null;
  plotLeft: number;
  plotTop: number;
  plotBottom: number;
  dateToX: (d: Date) => number;
};

export function CrosshairScrubber({
  month,
  plotLeft,
  plotTop,
  plotBottom,
  dateToX,
}: CrosshairScrubberProps) {
  if (!month) return null;
  const x = dateToX(monthToDate(month));
  return (
    <line
      x1={x}
      x2={x}
      y1={plotTop}
      y2={plotBottom}
      stroke="#111111"
      strokeWidth={1}
      strokeDasharray="4 3"
      opacity={0.45}
      pointerEvents="none"
    />
  );
}
