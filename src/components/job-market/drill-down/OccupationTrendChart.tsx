"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { line, scaleLinear } from "d3";
import type { ModelReleaseDatum } from "@/lib/data";
import type { OccupationDetailMetrics } from "@/lib/data/occupationDetail";
import {
  createZoomedDateToX,
  TIMELINE_YEARS,
  yearLabelX,
} from "@/lib/data/timelineScale";
import {
  AI_ERA_START,
  ModelReleaseMiniTimeline,
} from "@/components/job-market/drill-down/ModelReleaseMiniTimeline";

const PLOT_LEFT = 56;
const PLOT_RIGHT_PAD = 24;
const CHART_HEIGHT = 300;
const MARGIN_TOP = 36;

const STORY_START = new Date("2020-01-01");
const STORY_END = new Date("2027-01-01");

type TimeRange = "1Y" | "3Y" | "5Y" | "all";

type OccupationTrendChartProps = {
  metrics: OccupationDetailMetrics;
  models: ModelReleaseDatum[];
};

type PointTooltip = {
  x: number;
  y: number;
  month: string;
  value: number;
  vsBaseline: number;
};

function monthToDate(month: string): Date {
  return new Date(`${month}-01T12:00:00`);
}

function filterByRange(
  series: { month: string; posting_index: number }[],
  range: TimeRange,
  latestMonth: string,
): { month: string; posting_index: number }[] {
  if (range === "all") return series;
  const latest = monthToDate(latestMonth);
  const years = range === "1Y" ? 1 : range === "3Y" ? 3 : 5;
  const start = new Date(latest);
  start.setFullYear(start.getFullYear() - years);
  return series.filter((p) => monthToDate(p.month) >= start);
}

function formatMonthShort(month: string): string {
  const [y, m] = month.split("-");
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${names[Number(m) - 1]} ${y.slice(2)}`;
}

export function OccupationTrendChart({
  metrics,
  models,
}: OccupationTrendChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(700);
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [zoomYear, setZoomYear] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<PointTooltip | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const plotLeft = PLOT_LEFT;
  const plotRight = width - PLOT_RIGHT_PAD;

  const filteredSeries = useMemo(
    () => filterByRange(metrics.series, timeRange, metrics.latestMonth),
    [metrics.series, metrics.latestMonth, timeRange],
  );

  const domainStart = useMemo(() => {
    if (filteredSeries.length === 0) return STORY_START;
    return monthToDate(filteredSeries[0].month);
  }, [filteredSeries]);

  const domainEnd = useMemo(() => {
    if (filteredSeries.length === 0) return STORY_END;
    const last = monthToDate(filteredSeries[filteredSeries.length - 1].month);
    return new Date(last.getFullYear(), last.getMonth() + 1, 0);
  }, [filteredSeries]);

  const dateToX = useMemo(() => {
    if (zoomYear) {
      return createZoomedDateToX(plotLeft, plotRight, zoomYear);
    }
    return (date: Date) => {
      const t =
        (date.getTime() - domainStart.getTime()) /
        (domainEnd.getTime() - domainStart.getTime());
      return plotLeft + t * (plotRight - plotLeft);
    };
  }, [plotLeft, plotRight, zoomYear, domainStart, domainEnd]);

  const yMax = useMemo(() => {
    const vals = filteredSeries.map((p) => p.posting_index);
    return Math.max(120, Math.ceil((Math.max(...vals, 100) + 20) / 20) * 20);
  }, [filteredSeries]);

  const yScale = useMemo(
    () =>
      scaleLinear()
        .domain([Math.min(60, Math.floor(yMax * 0.3)), yMax])
        .range([CHART_HEIGHT - 32, MARGIN_TOP]),
    [yMax],
  );

  const linePath = useMemo(() => {
    const gen = line<{ month: string; posting_index: number }>()
      .x((d) => dateToX(monthToDate(d.month)))
      .y((d) => yScale(d.posting_index));
    return gen(filteredSeries);
  }, [filteredSeries, dateToX, yScale]);

  const baselineY = yScale(100);
  const aiEraX0 = dateToX(AI_ERA_START);
  const aiEraX1 = plotRight;

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let v = 60; v <= yMax; v += 20) ticks.push(v);
    return ticks;
  }, [yMax]);

  const annotationX = useMemo(() => {
    const peakX = dateToX(monthToDate(metrics.peakMonth));
    return Math.min(Math.max(peakX, plotLeft + 80), plotRight - 160);
  }, [metrics.peakMonth, dateToX, plotLeft, plotRight]);

  const ranges: TimeRange[] = ["1Y", "3Y", "5Y", "all"];

  return (
    <div
      ref={containerRef}
      className="relative overflow-x-auto rounded-xl border border-border bg-white p-5 md:p-6"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5">
            <h4 className="text-sm font-medium text-text-primary">
              Job posting index over time
            </h4>
            <span className="text-text-muted" title="Indeed sector posting index">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </span>
          </div>
          <p className="mt-0.5 text-xs text-text-muted">
            Monthly index (100 = March 2020 baseline)
          </p>
        </div>
        <div className="flex gap-3 text-xs text-text-secondary">
          {ranges.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setTimeRange(r);
                setZoomYear(null);
              }}
              className={
                timeRange === r
                  ? "font-medium text-text-primary underline underline-offset-4"
                  : "hover:text-text-primary"
              }
            >
              {r === "all" ? "All" : r}
            </button>
          ))}
        </div>
      </div>

      <svg
        width={width}
        height={CHART_HEIGHT + 8}
        className="overflow-visible"
        role="img"
        aria-label={`Job posting index for ${metrics.occupation}`}
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={plotLeft}
              x2={plotRight}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="#eeeeee"
              strokeWidth={1}
            />
            <text
              x={plotLeft - 8}
              y={yScale(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-text-muted text-[10px] tabular-nums"
            >
              {tick}
            </text>
          </g>
        ))}

        <rect
          x={aiEraX0}
          y={MARGIN_TOP}
          width={Math.max(0, aiEraX1 - aiEraX0)}
          height={CHART_HEIGHT - MARGIN_TOP - 32}
          fill="rgba(90, 122, 154, 0.08)"
        />
        <text
          x={aiEraX0 + 8}
          y={MARGIN_TOP + 12}
          className="fill-[#5a7a9a] text-[10px] font-medium"
        >
          AI era
        </text>

        <line
          x1={plotLeft}
          x2={plotRight}
          y1={baselineY}
          y2={baselineY}
          stroke="#999"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
        <text
          x={plotRight - 4}
          y={baselineY - 6}
          textAnchor="end"
          className="fill-text-muted text-[10px]"
        >
          Baseline
        </text>

        {linePath ? (
          <path
            d={linePath}
            fill="none"
            stroke="#1a1a1a"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {filteredSeries.map((point) => {
          const cx = dateToX(monthToDate(point.month));
          const cy = yScale(point.posting_index);
          return (
            <circle
              key={point.month}
              cx={cx}
              cy={cy}
              r={10}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() =>
                setTooltip({
                  x: cx,
                  y: cy,
                  month: point.month,
                  value: point.posting_index,
                  vsBaseline: point.posting_index - 100,
                })
              }
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}

        {TIMELINE_YEARS.filter((y) => {
          const d0 = domainStart.getFullYear();
          const d1 = domainEnd.getFullYear();
          return y >= d0 && y <= d1;
        }).map((year) => {
          const x = zoomYear
            ? yearLabelX(year, plotLeft, plotRight, zoomYear)
            : dateToX(new Date(`${year}-07-01`));
          return (
            <text
              key={year}
              x={x}
              y={CHART_HEIGHT + 4}
              textAnchor="middle"
              className="cursor-pointer fill-text-secondary text-[11px] hover:fill-text-primary"
              onClick={() =>
                setZoomYear((prev) => (prev === year ? null : year))
              }
            >
              {year}
            </text>
          );
        })}

        <foreignObject
          x={annotationX}
          y={MARGIN_TOP + 8}
          width={200}
          height={80}
        >
          <div className="rounded-md border border-border bg-white/95 px-2.5 py-2 text-[10px] leading-snug text-text-secondary shadow-sm">
            {metrics.annotation}
          </div>
        </foreignObject>
      </svg>

      {tooltip ? (
        <div
          className="pointer-events-none absolute z-20 rounded-md border border-border bg-white px-2.5 py-1.5 text-xs shadow-md"
          style={{
            left: tooltip.x,
            top: tooltip.y - 8,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="font-medium">{formatMonthShort(tooltip.month)}</div>
          <div className="text-text-secondary">{metrics.occupation}</div>
          <div className="tabular-nums">Index {tooltip.value.toFixed(1)}</div>
          <div className="tabular-nums text-text-muted">
            {tooltip.vsBaseline >= 0 ? "+" : ""}
            {tooltip.vsBaseline.toFixed(1)} vs 100
          </div>
        </div>
      ) : null}

      <ModelReleaseMiniTimeline
        models={models}
        plotLeft={plotLeft}
        plotRight={plotRight}
        zoomYear={zoomYear}
      />
    </div>
  );
}
