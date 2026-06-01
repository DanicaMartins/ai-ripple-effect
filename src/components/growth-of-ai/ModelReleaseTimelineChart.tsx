"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { scaleLinear } from "d3";
import type { ModelReleaseDatum } from "@/lib/data";
import { TIMELINE_EVENTS } from "@/lib/data/timelineScale";
import type { InsightMode } from "@/components/growth-of-ai/InsightRows";
import { DensityStrip } from "@/components/viz/DensityStrip";
import { RichTooltip } from "@/components/viz/RichTooltip";
import { TimelineAxis } from "@/components/growth-of-ai/TimelineAxis";
import {
  PLOT_LEFT,
  useTimelineViewport,
  Y_AXIS_GUTTER,
} from "@/hooks/useTimelineViewport";

const AXIS_BAND = 56;
const PADDING_TOP = 48;
const STEM_WIDTH = 5;
const MARKER_R = 9;
const HOVER_MARKER_R = 12;

export type TimelineChartHandle = {
  resetTimeline: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  focusSurge: (start: Date, end: Date) => void;
  scrollToModel: (model: ModelReleaseDatum) => void;
};

type ModelReleaseTimelineChartProps = {
  models: ModelReleaseDatum[];
  mode: InsightMode;
  selectedModel: ModelReleaseDatum | null;
  compareModel?: ModelReleaseDatum | null;
  onSelectModel: (model: ModelReleaseDatum, shiftKey?: boolean) => void;
  topModelKeys: Set<string>;
  surgeStart: Date;
  surgeEnd: Date;
  onScrubMonth?: (month: string | null, summary: string | null) => void;
  onScrollProgress?: (progress: number) => void;
};

const OPENAI_COLOR = "#4f8f7a";
const ANTHROPIC_COLOR = "#d4836a";
const Y_TICKS = [0, 25, 50, 75, 100];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function isAnthropic(organization: string): boolean {
  return organization.includes("Anthropic");
}

function orgColor(organization: string): string {
  return isAnthropic(organization) ? ANTHROPIC_COLOR : OPENAI_COLOR;
}

function logoHref(organization: string): string {
  return isAnthropic(organization)
    ? "/images/claude.svg"
    : "/images/ChatGPT.png";
}

function modelKey(model: ModelReleaseDatum): string {
  return `${model.model_name}-${model.release_date.toISOString()}`;
}

function isSameModel(
  a: ModelReleaseDatum | null,
  b: ModelReleaseDatum,
): boolean {
  return (
    a?.model_name === b.model_name &&
    a?.release_date.getTime() === b.release_date.getTime()
  );
}

function markerOpacity(
  model: ModelReleaseDatum,
  mode: InsightMode,
  isTop: boolean,
  inSurge: boolean,
  hasSelection: boolean,
  isSelected: boolean,
  isHovered: boolean,
  zoomYear: number | null,
): number {
  if (isSelected || isHovered) {
    return Math.min(1, 0.88 + 0.12 * (model.capability_score / 100));
  }
  if (hasSelection) return 0.38;
  if (mode === "power" && !isTop) return 0.32;
  if (mode === "surge" && !inSurge) return 0.35;
  if (zoomYear !== null && model.release_year !== zoomYear) return 0.28;
  return 0.52 + 0.48 * (model.capability_score / 100);
}

export const ModelReleaseTimelineChart = forwardRef<
  TimelineChartHandle,
  ModelReleaseTimelineChartProps
>(function ModelReleaseTimelineChart(
  {
    models,
    mode,
    selectedModel,
    compareModel = null,
    onSelectModel,
    topModelKeys,
    surgeStart,
    surgeEnd,
    onScrubMonth,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const scrollbarRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(800);
  const [containerHeight, setContainerHeight] = useState(520);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoverNamePos, setHoverNamePos] = useState({ x: 0, y: 0 });
  const [scrubMonth, setScrubMonth] = useState<string | null>(null);
  const [richTooltip, setRichTooltip] = useState<{
    model: ModelReleaseDatum;
    x: number;
    y: number;
  } | null>(null);

  const viewport = useTimelineViewport(viewportWidth);
  const {
    panPx,
    zoomYear,
    plotWidth,
    timeRangeWidth,
    contentWidth,
    maxPan,
    isZoomed,
    useMonthTicks,
    dateToX,
    setPanPx,
    resetTimeline,
    zoomIn,
    zoomOut,
    focusSurgeBand,
    zoomToYear,
    centerOnDate,
    isFullStory,
  } = viewport;

  const plotRight = PLOT_LEFT + timeRangeWidth;
  const baselineY = containerHeight - AXIS_BAND;
  const plotTop = PADDING_TOP;

  const yScale = useMemo(
    () =>
      scaleLinear().domain([0, 100]).range([baselineY, plotTop]),
    [baselineY, plotTop],
  );

  const surgeBand = useMemo(() => {
    if (mode !== "surge") return null;
    return {
      x1: dateToX(surgeStart),
      x2: dateToX(surgeEnd),
    };
  }, [dateToX, mode, surgeEnd, surgeStart]);

  const hasSelection = selectedModel !== null;

  useEffect(() => {
    const container = containerRef.current;
    const viewport = viewportRef.current;
    if (!container && !viewport) return;

    const ro = new ResizeObserver(([entry]) => {
      const target = entry.target as HTMLElement;
      if (target === container && entry.contentRect.height > 0) {
        setContainerHeight(entry.contentRect.height);
      }
      if (target === viewport && entry.contentRect.width > 0) {
        setViewportWidth(entry.contentRect.width);
      }
    });

    if (container) ro.observe(container);
    if (viewport) ro.observe(viewport);
    return () => ro.disconnect();
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      resetTimeline() {
        resetTimeline();
      },
      zoomIn() {
        zoomIn(viewportWidth);
      },
      zoomOut() {
        zoomOut(viewportWidth);
      },
      focusSurge(start: Date, end: Date) {
        focusSurgeBand(start, end);
      },
      scrollToModel(model: ModelReleaseDatum) {
        centerOnDate(model.release_date);
      },
    }),
    [
      centerOnDate,
      focusSurgeBand,
      resetTimeline,
      viewportWidth,
      zoomIn,
      zoomOut,
    ],
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (event: WheelEvent) => {
      const isZoomGesture = event.ctrlKey || event.metaKey;

      if (isZoomGesture) {
        event.preventDefault();
        const rect = el.getBoundingClientRect();
        const pointerX = event.clientX - rect.left;
        if (event.deltaY < 0) zoomIn(viewportWidth, pointerX);
        else zoomOut(viewportWidth, pointerX);
        return;
      }

      if (!isZoomed) return;

      const delta = event.deltaY !== 0 ? event.deltaY : event.deltaX;
      const atMin = panPx <= 0;
      const atMax = panPx >= maxPan - 1;

      if (atMin && delta < 0) return;
      if (atMax && delta > 0) return;

      event.preventDefault();
      setPanPx((current) => current + delta);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isZoomed, maxPan, panPx, setPanPx, viewportWidth, zoomIn, zoomOut]);

  useEffect(() => {
    if (!isZoomed) return;
    const bar = scrollbarRef.current;
    if (!bar) return;
    bar.scrollLeft = panPx;
  }, [isZoomed, panPx]);

  const handleScrollbarScroll = () => {
    const bar = scrollbarRef.current;
    if (!bar) return;
    setPanPx(clamp(bar.scrollLeft, 0, maxPan));
  };

  const releasesByMonth = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of models) {
      const month = m.release_date.toISOString().slice(0, 7);
      map.set(month, (map.get(month) ?? 0) + 1);
    }
    const months = [...map.keys()].sort();
    return {
      months,
      counts: months.map((mo) => map.get(mo) ?? 0),
    };
  }, [models]);

  const handleHover = (model: ModelReleaseDatum, cx: number, cy: number) => {
    setHoveredKey(modelKey(model));
    setHoverNamePos({ x: cx, y: cy - 28 });
    setRichTooltip({ model, x: cx, y: cy });
  };

  const handleScrubAtPointer = (clientX: number, containerLeft: number) => {
    const x = clientX - containerLeft;
    let closestMonth: string | null = null;
    let closestDist = Infinity;
    for (const month of releasesByMonth.months) {
      const d = new Date(`${month}-01T12:00:00`);
      const mx = dateToX(d);
      const dist = Math.abs(mx - x);
      if (dist < closestDist) {
        closestDist = dist;
        closestMonth = month;
      }
    }
    if (closestDist > 50) {
      setScrubMonth(null);
      onScrubMonth?.(null, null);
      return;
    }
    setScrubMonth(closestMonth);
    if (!closestMonth) return;
    const inMonth = models
      .filter((m) => m.release_date.toISOString().slice(0, 7) === closestMonth)
      .sort((a, b) => b.capability_score - a.capability_score);
    const top = inMonth
      .slice(0, 3)
      .map((m) => m.model_name)
      .join(", ");
    const summary = `${inMonth.length} releases · ${top || "—"}`;
    onScrubMonth?.(closestMonth, summary);
  };

  return (
    <div ref={containerRef} className="flex h-full min-h-0 w-full flex-col">
      <div className="relative flex min-h-0 flex-1">
        <div
          className="z-20 flex shrink-0 flex-col border-r border-border-subtle bg-white"
          style={{ width: Y_AXIS_GUTTER }}
        >
          <p
            className="shrink-0 px-1 pt-2 text-[9px] leading-tight text-text-muted"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            Capability proxy (index)
          </p>
          <div className="flex min-h-0 flex-1 flex-col-reverse justify-between pb-14">
            {Y_TICKS.map((tick) => (
              <div
                key={tick}
                className="flex items-center justify-end pr-2 text-[11px] font-medium text-text-muted"
              >
                {tick}
              </div>
            ))}
          </div>
        </div>

        <div
          ref={viewportRef}
          className="relative min-h-0 flex-1 overflow-hidden"
        >
          {isZoomed ? (
            <button
              type="button"
              onClick={() => resetTimeline()}
              className="absolute right-3 top-2 z-30 text-xs font-medium text-text-secondary underline-offset-2 hover:text-text-primary hover:underline"
            >
              Reset view
            </button>
          ) : null}

          <div
            className="relative will-change-transform"
            style={{
              width: contentWidth,
              height: containerHeight,
              transform: `translateX(-${panPx}px)`,
            }}
          >
            <svg
              width={contentWidth}
              height={containerHeight}
              className="block"
              role="img"
              aria-label="Model releases timeline, 2020 to 2026"
            >
              {Y_TICKS.map((tick) => (
                <line
                  key={tick}
                  x1={PLOT_LEFT}
                  x2={plotRight}
                  y1={yScale(tick)}
                  y2={yScale(tick)}
                  stroke="var(--border-subtle)"
                  strokeWidth={1}
                />
              ))}

              {surgeBand ? (
                <rect
                  x={surgeBand.x1}
                  y={plotTop}
                  width={Math.max(0, surgeBand.x2 - surgeBand.x1)}
                  height={baselineY - plotTop}
                  fill="var(--border-subtle)"
                  opacity={0.55}
                />
              ) : null}

              {TIMELINE_EVENTS.map((event) => {
                const x = dateToX(event.date);
                if (x < PLOT_LEFT - 40 || x > plotRight + 40) return null;
                return (
                  <g key={event.id} opacity={0.65}>
                    <line
                      x1={x}
                      x2={x}
                      y1={plotTop}
                      y2={baselineY}
                      stroke="var(--text-muted)"
                      strokeWidth={1}
                      strokeDasharray="3 4"
                    />
                    <text
                      x={x}
                      y={plotTop - 8}
                      fill="var(--text-muted)"
                      fontSize={10}
                      textAnchor="middle"
                    >
                      {event.label}
                    </text>
                  </g>
                );
              })}

              {models.map((model) => {
                const key = modelKey(model);
                const cx = dateToX(model.release_date);
                const cy = yScale(model.capability_score);
                const isTop = topModelKeys.has(key);
                const inSurge =
                  model.release_date >= surgeStart &&
                  model.release_date <= surgeEnd;
                const isSelected = isSameModel(selectedModel, model);
                const isHovered = hoveredKey === key;
                const headR =
                  isHovered || isSelected ? HOVER_MARKER_R : MARKER_R;
                const opacity = markerOpacity(
                  model,
                  mode,
                  isTop,
                  inSurge,
                  hasSelection,
                  isSelected,
                  isHovered,
                  zoomYear,
                );
                const color = orgColor(model.organization);
                const showLabel =
                  (isHovered || isSelected) && mode === "power" && isTop;

                const cullMargin = isFullStory ? timeRangeWidth : 24;
                if (
                  cx < PLOT_LEFT - cullMargin ||
                  cx > plotRight + cullMargin
                ) {
                  return null;
                }

                return (
                  <g
                    key={key}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => handleHover(model, cx, cy)}
                    onMouseMove={() => handleHover(model, cx, cy)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={(e) => onSelectModel(model, e.shiftKey)}
                  >
                    <line
                      x1={cx}
                      x2={cx}
                      y1={baselineY}
                      y2={cy - headR}
                      stroke={color}
                      strokeWidth={
                        isHovered || isSelected ? STEM_WIDTH + 1 : STEM_WIDTH
                      }
                      strokeLinecap="round"
                      strokeOpacity={opacity}
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={headR}
                      fill="white"
                      stroke={isSelected ? "var(--text-primary)" : color}
                      strokeWidth={isSelected ? 2.5 : 2}
                      opacity={opacity}
                    />
                    <image
                      href={logoHref(model.organization)}
                      x={cx - headR + 2}
                      y={cy - headR + 2}
                      width={(headR - 2) * 2}
                      height={(headR - 2) * 2}
                      preserveAspectRatio="xMidYMid meet"
                      opacity={opacity}
                    />
                    {showLabel ? (
                      <text
                        x={cx}
                        y={cy - headR - 6}
                        fill="var(--text-primary)"
                        fontSize={10}
                        textAnchor="middle"
                      >
                        {model.model_name.length > 24
                          ? `${model.model_name.slice(0, 22)}…`
                          : model.model_name}
                      </text>
                    ) : null}
                  </g>
                );
              })}

              {scrubMonth ? (
                <line
                  x1={dateToX(new Date(`${scrubMonth}-01T12:00:00`))}
                  x2={dateToX(new Date(`${scrubMonth}-01T12:00:00`))}
                  y1={plotTop}
                  y2={baselineY}
                  stroke="#111"
                  strokeDasharray="4 3"
                  opacity={0.35}
                />
              ) : null}

              <TimelineAxis
                baselineY={baselineY}
                plotLeft={PLOT_LEFT}
                timeRangeWidth={timeRangeWidth}
                domainStart={viewport.domainStart}
                domainEnd={viewport.domainEnd}
                dateToX={dateToX}
                isFullStory={isFullStory}
                useMonthLabels={useMonthTicks}
                zoomYear={zoomYear}
                onYearClick={(year) => zoomToYear(year)}
                onResetYear={() => resetTimeline()}
              />

            </svg>

            {richTooltip ? (
              <RichTooltip
                title={richTooltip.model.model_name}
                x={richTooltip.x}
                y={richTooltip.y - 12}
                rows={[
                  {
                    label: "Organization",
                    value: richTooltip.model.organization,
                  },
                  {
                    label: "Capability",
                    value: richTooltip.model.capability_score.toFixed(1),
                  },
                  {
                    label: "Rank",
                    value: String(richTooltip.model.capability_rank),
                  },
                  {
                    label: "Frontier",
                    value: richTooltip.model.frontier_model ? "Yes" : "No",
                  },
                ]}
                footnote={
                  richTooltip.model.tasks.length > 0
                    ? richTooltip.model.tasks.slice(0, 3).join(" · ")
                    : undefined
                }
              />
            ) : null}

            {hoveredKey && !richTooltip ? (
              <div
                className="pointer-events-none absolute z-20 rounded-md bg-[#111] px-2.5 py-1 text-xs font-medium text-white shadow-md"
                style={{
                  left: hoverNamePos.x,
                  top: hoverNamePos.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                {models.find((m) => modelKey(m) === hoveredKey)?.model_name}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className="shrink-0 cursor-crosshair border-t border-border-subtle px-2 pt-2"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          handleScrubAtPointer(e.clientX, rect.left);
        }}
        onMouseLeave={() => {
          setScrubMonth(null);
          onScrubMonth?.(null, null);
        }}
      >
        <p className="mb-1 text-[9px] text-text-muted">Release density (scrub)</p>
        <DensityStrip
          months={releasesByMonth.months}
          values={releasesByMonth.counts}
          width={contentWidth}
          plotLeft={PLOT_LEFT}
          plotRight={plotRight}
          height={44}
          dateToX={dateToX}
          highlightMonth={scrubMonth}
        />
      </div>

      {compareModel && selectedModel ? (
        <p className="shrink-0 px-2 py-1 text-[10px] text-text-secondary">
          Comparing {selectedModel.model_name} with {compareModel.model_name}
        </p>
      ) : null}

      {isZoomed ? (
        <div className="shrink-0 border-t border-border-subtle pt-2">
          <div
            ref={scrollbarRef}
            className="timeline-scroll timeline-scrollbar-track w-full overflow-x-scroll"
            onScroll={handleScrollbarScroll}
            aria-label="Timeline scroll position"
          >
            <div style={{ width: contentWidth, height: 1 }} />
          </div>
        </div>
      ) : null}
    </div>
  );
});
