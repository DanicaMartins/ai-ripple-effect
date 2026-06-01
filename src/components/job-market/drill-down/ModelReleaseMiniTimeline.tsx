"use client";

import { useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3";
import type { ModelReleaseDatum } from "@/lib/data";
import { createZoomedDateToX } from "@/lib/data/timelineScale";

const STORY_START = new Date("2020-01-01");
const STORY_END = new Date("2027-01-01");
const AI_ERA_START = new Date("2022-11-30");
const BAR_AREA_HEIGHT = 56;

type ModelReleaseMiniTimelineProps = {
  models: ModelReleaseDatum[];
  plotLeft: number;
  plotRight: number;
  zoomYear: number | null;
};

type ModelTooltip = {
  x: number;
  y: number;
  model: ModelReleaseDatum;
};

function isAnthropic(org: string) {
  return org.includes("Anthropic");
}

export function ModelReleaseMiniTimeline({
  models,
  plotLeft,
  plotRight,
  zoomYear,
}: ModelReleaseMiniTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<ModelTooltip | null>(null);

  const dateToX = useMemo(
    () => createZoomedDateToX(plotLeft, plotRight, zoomYear),
    [plotLeft, plotRight, zoomYear],
  );

  const capabilityScale = useMemo(() => {
    const scores = models.map((m) => m.capability_score);
    const max = Math.max(...scores, 1);
    return scaleLinear().domain([0, max]).range([8, 44]);
  }, [models]);

  const sorted = useMemo(
    () =>
      [...models].sort(
        (a, b) => a.release_date.getTime() - b.release_date.getTime(),
      ),
    [models],
  );

  const width = plotRight;

  return (
    <div ref={containerRef} className="relative mt-2">
      <div className="mb-2 flex items-center gap-1">
        <h4 className="text-sm font-medium text-text-primary">
          Model releases over time
        </h4>
        <span
          className="text-text-muted"
          title="Major OpenAI and Anthropic model releases aligned to the chart timeline"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
        </span>
      </div>

      <svg width={width} height={BAR_AREA_HEIGHT + 24} className="overflow-visible">
        <line
          x1={plotLeft}
          x2={plotRight}
          y1={BAR_AREA_HEIGHT}
          y2={BAR_AREA_HEIGHT}
          stroke="#e5e5e5"
        />

        {sorted.map((model) => {
          const x = dateToX(model.release_date);
          const h = capabilityScale(model.capability_score);
          const anthropic = isAnthropic(model.organization);
          const color = anthropic ? "#c49a7a" : "#6a9aaa";
          return (
            <rect
              key={`${model.model_name}-${model.release_date.toISOString()}`}
              x={x - 2}
              y={BAR_AREA_HEIGHT - h}
              width={4}
              height={h}
              fill={color}
              opacity={0.75}
              rx={1}
              className="cursor-pointer"
              onMouseEnter={() =>
                setTooltip({ x, y: BAR_AREA_HEIGHT - h - 8, model })
              }
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#6a9aaa]" />
          OpenAI / ChatGPT
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#c49a7a]" />
          Anthropic / Claude
        </span>
      </div>

      <p className="mt-3 text-[10px] text-text-muted">
        Global job posting data ·{" "}
        <a href="#methodology" className="underline-offset-2 hover:underline">
          About this data
        </a>
      </p>

      {tooltip ? (
        <div
          className="pointer-events-none absolute z-20 max-w-[200px] rounded-md border border-border bg-white px-2.5 py-2 text-[11px] shadow-md"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="font-medium text-text-primary">
            {tooltip.model.model_name}
          </div>
          <div className="text-text-secondary">{tooltip.model.organization}</div>
          <div className="tabular-nums text-text-muted">
            {tooltip.model.release_date.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </div>
          <div className="tabular-nums">
            Capability {tooltip.model.capability_score.toFixed(0)}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { AI_ERA_START };
