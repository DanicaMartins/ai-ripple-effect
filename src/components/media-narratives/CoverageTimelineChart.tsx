"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { area, line, scaleLinear, stack } from "d3";
import type { MediaMonthlyRow } from "@/lib/data/loadMediaNarratives";
import type { FrameMonthlyRow } from "@/lib/data/mediaFrameMonthly";
import {
  MEDIA_FRAME_COLORS,
  MEDIA_FRAME_LABELS,
  MEDIA_FRAME_ORDER,
  MEDIA_KEYWORD_CHIPS,
  formatMonthLabel,
  type MediaFrameId,
  type MediaKeywordId,
} from "@/lib/data/mediaFrames";
import {
  createZoomedDateToX,
  TIMELINE_EVENTS,
  TIMELINE_YEARS,
  yearLabelX,
} from "@/lib/data/timelineScale";
import { BrushStrip } from "@/components/viz/BrushStrip";
import { CrosshairScrubber } from "@/components/viz/CrosshairScrubber";
import { EventMarkers } from "@/components/viz/EventMarkers";
import { RichTooltip } from "@/components/viz/RichTooltip";
import {
  nearestMonthFromX,
  type BrushRange,
} from "@/lib/viz/monthUtils";

const PLOT_LEFT = 48;
const PLOT_RIGHT_PAD = 16;
const CHART_HEIGHT = 320;
const MARGIN_TOP = 28;
const MEDIA_EVENT_IDS = new Set([
  "chatgpt",
  "gpt4",
  "frontier-race",
  "agentic-ai",
]);

type CoverageTimelineChartProps = {
  monthly: MediaMonthlyRow[];
  frameMonthly: FrameMonthlyRow[];
  activeKeywords: MediaKeywordId[];
  viewMode: "total" | "by_frame";
  selectedMonth: string | null;
  scrubMonth?: string | null;
  selectedEventId: string | null;
  selectedFrameId: MediaFrameId | null;
  brushRange: BrushRange;
  dominantFrameByMonth?: Map<string, string>;
  onSelectMonth: (month: string | null) => void;
  onSelectEvent: (eventId: string | null) => void;
  onBrushChange: (range: BrushRange) => void;
  onScrubMonth?: (month: string | null) => void;
};

function monthToDate(month: string): Date {
  return new Date(`${month}-01T12:00:00`);
}

export function CoverageTimelineChart({
  monthly,
  frameMonthly,
  activeKeywords,
  viewMode,
  selectedMonth,
  scrubMonth = null,
  selectedEventId,
  selectedFrameId,
  brushRange,
  dominantFrameByMonth,
  onSelectMonth,
  onSelectEvent,
  onBrushChange,
  onScrubMonth,
}: CoverageTimelineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [zoomYear, setZoomYear] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<{
    month: string;
    rows: { label: string; value: string }[];
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const plotLeft = PLOT_LEFT;
  const plotRight = width - PLOT_RIGHT_PAD;
  const months = useMemo(() => monthly.map((m) => m.month), [monthly]);

  const dateToX = useMemo(
    () => createZoomedDateToX(plotLeft, plotRight, zoomYear),
    [plotLeft, plotRight, zoomYear],
  );

  const stackData = useMemo(() => {
    return frameMonthly.map((row) => {
      const entry: Record<string, number | string> = { month: row.month };
      for (const fid of MEDIA_FRAME_ORDER) {
        entry[fid] = row.byFrame[fid] ?? 0;
      }
      return entry;
    });
  }, [frameMonthly]);

  const stackSeries = useMemo(() => {
    return stack<Record<string, number | string>>()
      .keys(MEDIA_FRAME_ORDER)
      .value((d, key) => Number(d[key] ?? 0))(stackData);
  }, [stackData]);

  const yMax = useMemo(() => {
    if (viewMode === "by_frame") {
      const peaks = frameMonthly.map((r) => r.total);
      return Math.ceil(Math.max(...peaks, 1) / 50) * 50 + 50;
    }
    const totals = monthly.map((m) => m.total);
    const kwMax =
      activeKeywords.length > 0
        ? Math.max(
            ...monthly.flatMap((m) =>
              activeKeywords.map((k) => m.keywords[k] ?? 0),
            ),
          )
        : 0;
    return Math.ceil(Math.max(...totals, kwMax, 1) / 50) * 50 + 50;
  }, [monthly, activeKeywords, viewMode, frameMonthly]);

  const yScale = useMemo(
    () =>
      scaleLinear()
        .domain([0, yMax])
        .range([CHART_HEIGHT - 24, MARGIN_TOP]),
    [yMax],
  );

  const totalAreaPath = useMemo(() => {
    const gen = area<MediaMonthlyRow>()
      .x((d) => dateToX(monthToDate(d.month)))
      .y0(CHART_HEIGHT - 24)
      .y1((d) => yScale(d.total));
    return gen(monthly) ?? "";
  }, [monthly, dateToX, yScale]);

  const totalLinePath = useMemo(() => {
    const gen = line<MediaMonthlyRow>()
      .x((d) => dateToX(monthToDate(d.month)))
      .y((d) => yScale(d.total));
    return gen(monthly) ?? "";
  }, [monthly, dateToX, yScale]);

  const keywordLines = useMemo(() => {
    return activeKeywords.map((kwId) => {
      const chip = MEDIA_KEYWORD_CHIPS.find((c) => c.id === kwId)!;
      const gen = line<MediaMonthlyRow>()
        .x((d) => dateToX(monthToDate(d.month)))
        .y((d) => yScale(d.keywords[kwId] ?? 0));
      return {
        id: kwId,
        color: chip.color,
        label: chip.label,
        path: gen(monthly) ?? "",
      };
    });
  }, [monthly, activeKeywords, dateToX, yScale]);

  const events = useMemo(
    () => TIMELINE_EVENTS.filter((e) => MEDIA_EVENT_IDS.has(e.id)),
    [],
  );

  const yTicks = useMemo(() => {
    const step = yMax <= 200 ? 50 : 100;
    const ticks: number[] = [];
    for (let v = 0; v <= yMax; v += step) ticks.push(v);
    return ticks;
  }, [yMax]);

  const crosshairMonth = scrubMonth ?? selectedMonth;

  const updateTooltip = useCallback(
    (clientX: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const month = nearestMonthFromX(months, clientX, rect.left, dateToX);
      onScrubMonth?.(month);
      if (!month) {
        setTooltip(null);
        return;
      }
      const row = monthly.find((m) => m.month === month);
      if (!row) return;
      const rows: { label: string; value: string }[] = [
        { label: "Articles", value: String(row.total) },
      ];
      if (dominantFrameByMonth?.get(month)) {
        rows.push({
          label: "Dominant frame",
          value: dominantFrameByMonth.get(month)!,
        });
      }
      for (const kw of activeKeywords) {
        const chip = MEDIA_KEYWORD_CHIPS.find((c) => c.id === kw)!;
        rows.push({
          label: chip.label,
          value: String(row.keywords[kw] ?? 0),
        });
      }
      setTooltip({ month, rows });
    },
    [months, dateToX, monthly, dominantFrameByMonth, activeKeywords, onScrubMonth],
  );

  const brushValues = useMemo(
    () => monthly.map((m) => m.total),
    [monthly],
  );

  return (
    <div ref={containerRef} className="viz-chart-panel">
      <h3 className="viz-chart-panel-title">
        {viewMode === "by_frame"
          ? "Headline volume by narrative frame"
          : "Total AI–jobs headline volume"}
      </h3>

      {viewMode === "by_frame" ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {MEDIA_FRAME_ORDER.map((fid) => (
            <span
              key={fid}
              className="inline-flex items-center gap-1 text-[10px]"
              style={{
                opacity: selectedFrameId && selectedFrameId !== fid ? 0.45 : 1,
              }}
            >
              <span
                className="inline-block h-2 w-2 rounded-sm"
                style={{ backgroundColor: MEDIA_FRAME_COLORS[fid] }}
              />
              {MEDIA_FRAME_LABELS[fid]}
            </span>
          ))}
        </div>
      ) : null}

      <svg
        width={width}
        height={CHART_HEIGHT + 24}
        className="overflow-visible"
        role="img"
        aria-label="Coverage timeline"
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={plotLeft}
              x2={plotRight}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="var(--border)"
            />
            <text
              x={plotLeft - 8}
              y={yScale(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-text-muted text-[10px]"
            >
              {tick}
            </text>
          </g>
        ))}

        {viewMode === "by_frame"
          ? stackSeries.map((series) => {
              const fid = series.key as MediaFrameId;
              const color = MEDIA_FRAME_COLORS[fid];
              const isHi = selectedFrameId === fid;
              const gen = area<[number, number]>()
                .x((_, idx) =>
                  dateToX(
                    monthToDate((stackData[idx] as { month: string }).month),
                  ),
                )
                .y0((d) => yScale(d[0]))
                .y1((d) => yScale(d[1]));
              const d = gen(series as [number, number][]) ?? "";
              return (
                <path
                  key={fid}
                  d={d}
                  fill={color}
                  opacity={isHi ? 0.8 : selectedFrameId ? 0.18 : 0.5}
                />
              );
            })
          : (
            <>
              <path d={totalAreaPath} fill="#3a5c7618" />
              <path
                d={totalLinePath}
                fill="none"
                stroke="#3a5c76"
                strokeWidth={2.5}
              />
            </>
          )}

        {viewMode === "total" &&
          keywordLines.map((kl) => (
            <path
              key={kl.id}
              d={kl.path}
              fill="none"
              stroke={kl.color}
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          ))}

        <CrosshairScrubber
          month={crosshairMonth}
          plotLeft={plotLeft}
          plotTop={MARGIN_TOP}
          plotBottom={CHART_HEIGHT - 20}
          dateToX={dateToX}
        />

        <EventMarkers
          events={events}
          dateToX={dateToX}
          plotTop={MARGIN_TOP}
          plotBottom={CHART_HEIGHT - 20}
          selectedEventId={selectedEventId}
          onSelectEvent={(id) => {
            onSelectEvent(id);
            if (id) {
              const ev = events.find((e) => e.id === id);
              if (ev) setZoomYear(ev.date.getFullYear());
            }
          }}
          eventIds={MEDIA_EVENT_IDS}
        />

        <rect
          x={plotLeft}
          y={MARGIN_TOP}
          width={plotRight - plotLeft}
          height={CHART_HEIGHT - MARGIN_TOP - 20}
          fill="transparent"
          className="cursor-crosshair"
          onClick={(e) => {
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const month = nearestMonthFromX(
              months,
              e.clientX,
              rect.left,
              dateToX,
            );
            onSelectMonth(month === selectedMonth ? null : month);
          }}
          onMouseMove={(e) => updateTooltip(e.clientX)}
          onMouseLeave={() => {
            setTooltip(null);
            onScrubMonth?.(null);
          }}
        />

        {TIMELINE_YEARS.map((year) => (
          <text
            key={year}
            x={yearLabelX(year, plotLeft, plotRight, zoomYear)}
            y={CHART_HEIGHT + 14}
            textAnchor="middle"
            className="cursor-pointer fill-text-muted text-[10px] hover:fill-text-primary"
            onClick={() => setZoomYear((z) => (z === year ? null : year))}
          >
            {year}
          </text>
        ))}
      </svg>

      <BrushStrip
        months={months}
        values={brushValues}
        plotLeft={plotLeft}
        width={width}
        dateToX={dateToX}
        range={brushRange}
        onChange={onBrushChange}
        label="Drag to filter months (updates evidence list)"
      />

      {tooltip ? (
        <RichTooltip
          title={formatMonthLabel(tooltip.month)}
          x={dateToX(monthToDate(tooltip.month))}
          y={56}
          rows={tooltip.rows}
        />
      ) : null}

      <p className="pb-2 text-[11px] text-text-muted">
        Hover to scrub · Click a month to pin · Click event labels to zoom
      </p>
    </div>
  );
}
