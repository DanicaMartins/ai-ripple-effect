"use client";

import { useState } from "react";
import { line, scaleLinear } from "d3";
import type { MediaFrameRow } from "@/lib/data/loadMediaNarratives";
import type { FrameMonthlyRow } from "@/lib/data/mediaFrameMonthly";
import {
  MEDIA_FRAME_COLORS,
  MEDIA_FRAME_ORDER,
  type MediaFrameId,
} from "@/lib/data/mediaFrames";

type NarrativeFramingExplorerProps = {
  frames: MediaFrameRow[];
  frameMonthly: FrameMonthlyRow[];
  selectedFrameId: MediaFrameId | null;
  frameDescriptions: Record<string, string>;
  onSelectFrame: (frameId: MediaFrameId | null) => void;
};

function FrameSparkline({
  frameId,
  frameMonthly,
  color,
}: {
  frameId: MediaFrameId;
  frameMonthly: FrameMonthlyRow[];
  color: string;
}) {
  const w = 120;
  const h = 28;
  const values = frameMonthly.map((r) => {
    const total = r.total || 1;
    return (r.byFrame[frameId] ?? 0) / total;
  });
  const max = Math.max(...values, 0.01);
  const xScale = scaleLinear()
    .domain([0, frameMonthly.length - 1])
    .range([2, w - 2]);
  const yScale = scaleLinear().domain([0, max]).range([h - 2, 2]);
  const path =
    line<number>()
      .x((_, i) => xScale(i))
      .y((v) => yScale(v))(values) ?? "";

  return (
    <svg width={w} height={h} className="mt-2 opacity-80">
      <path d={path} fill="none" stroke={color} strokeWidth={1.5} />
    </svg>
  );
}

export function NarrativeFramingExplorer({
  frames,
  frameMonthly,
  selectedFrameId,
  frameDescriptions,
  onSelectFrame,
}: NarrativeFramingExplorerProps) {
  const [hoverId, setHoverId] = useState<MediaFrameId | null>(null);

  const sorted = MEDIA_FRAME_ORDER.map((id) =>
    frames.find((f) => f.frame_id === id),
  ).filter((f): f is MediaFrameRow => f != null && f.count > 0);

  const maxShare = Math.max(...sorted.map((f) => f.share), 0.01);

  return (
    <div>
      <p className="mb-1 text-sm text-text-primary">
        How headlines framed the story
      </p>
      <p className="mb-6 text-xs text-text-muted">
        Share of retained headlines by primary frame
      </p>

      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gridAutoRows: "minmax(88px, auto)",
        }}
      >
        {sorted.map((frame) => {
          const isSelected = selectedFrameId === frame.frame_id;
          const color =
            MEDIA_FRAME_COLORS[frame.frame_id as MediaFrameId] ?? "#a8a8a8";
          const spanRows =
            frame.share >= maxShare * 0.85
              ? 2
              : frame.share >= maxShare * 0.45
                ? 2
                : 1;
          const spanCols = frame.share >= maxShare * 0.7 ? 2 : 1;

          return (
            <button
              key={frame.frame_id}
              type="button"
              onMouseEnter={() =>
                setHoverId(frame.frame_id as MediaFrameId)
              }
              onMouseLeave={() => setHoverId(null)}
              onClick={() =>
                onSelectFrame(
                  isSelected ? null : (frame.frame_id as MediaFrameId),
                )
              }
              className="flex flex-col justify-between rounded-lg border p-4 text-left transition-all hover:shadow-sm"
              style={{
                gridRow: `span ${spanRows}`,
                gridColumn: `span ${spanCols}`,
                borderColor: isSelected ? color : "var(--border)",
                backgroundColor: isSelected ? `${color}14` : `${color}0a`,
                boxShadow: isSelected
                  ? `inset 0 0 0 1px ${color}40`
                  : undefined,
              }}
              title={`${frame.frame_label}: ${frame.count} articles, peak ${frame.peak_month}`}
            >
              <div>
                <span
                  className="text-2xl font-semibold tabular-nums"
                  style={{ color }}
                >
                  {(frame.share * 100).toFixed(1)}%
                </span>
                <p className="mt-1 font-medium text-sm text-text-primary">
                  {frame.frame_label}
                </p>
                <p className="mt-1 text-xs leading-snug text-text-secondary line-clamp-2">
                  {frameDescriptions[frame.frame_id] ?? ""}
                </p>
              </div>
              <p className="mt-3 text-[10px] text-text-muted">
                {frame.count.toLocaleString("en-US")} articles
                {frame.peak_month
                  ? ` · peak ${frame.peak_month}`
                  : ""}
              </p>
              {(hoverId === frame.frame_id || isSelected) && (
                <FrameSparkline
                  frameId={frame.frame_id as MediaFrameId}
                  frameMonthly={frameMonthly}
                  color={color}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
