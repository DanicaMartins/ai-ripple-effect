"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { line, scaleLinear } from "d3";
import {
  ALL_CATEGORY_LINE_COLORS,
  JOB_CATEGORY_COLORS,
  JOB_CATEGORY_IDS,
  JOB_CATEGORY_LABELS,
  categoryIdFromLabel,
  type JobCategoryId,
} from "@/lib/data/jobCategories";
import {
  AI_ACCELERATION_MONTH,
  BASELINE_MONTH,
  type JobInsightHighlight,
} from "@/lib/data/jobInsights";
import type { JobHeatmapRow, JobTrendRow } from "@/lib/data/loadJobPostings";
import type { ModelReleaseDatum } from "@/lib/data";
import {
  createZoomedDateToX,
  TIMELINE_EVENTS,
  TIMELINE_YEARS,
  yearLabelX,
} from "@/lib/data/timelineScale";
import { JobChartLegend } from "@/components/job-market/JobChartLegend";
import { ModelReleaseMiniTimeline } from "@/components/job-market/drill-down/ModelReleaseMiniTimeline";
import { BrushStrip } from "@/components/viz/BrushStrip";
import { CrosshairScrubber } from "@/components/viz/CrosshairScrubber";
import {
  monthInRange,
  nearestMonthFromX,
  formatMonthShort,
  type BrushRange,
} from "@/lib/viz/monthUtils";
import type { DrillDownSelection } from "@/components/job-market/drill-down/OccupationDrillDownSection";

const PLOT_LEFT = 48;
const PLOT_RIGHT_PAD = 16;
const HEATMAP_LABEL_W = 168;
const LINE_HEIGHT = 300;
const HEATMAP_ROW = 22;
const MARGIN_TOP = 28;
const EVENT_IDS = new Set(["covid", "chatgpt"]);

const STORY_START = new Date("2020-01-01");
const STORY_END = new Date("2027-01-01");

export type OccupationSelectPayload = {
  categoryId: Exclude<JobCategoryId, "all">;
  occupation: string;
};

type JobMarketChartProps = {
  trends: JobTrendRow[];
  heatmap: JobHeatmapRow[];
  category: JobCategoryId;
  highlight: JobInsightHighlight | null;
  brushRange?: BrushRange;
  scrubMonth?: string | null;
  models?: ModelReleaseDatum[];
  drillDown?: DrillDownSelection | null;
  onBrushChange?: (range: BrushRange) => void;
  onScrubMonth?: (month: string | null) => void;
  onOccupationSelect?: (payload: OccupationSelectPayload) => void;
};

type TooltipState =
  | {
      kind: "line";
      x: number;
      y: number;
      month: string;
      category: string;
      value: number;
    }
  | {
      kind: "heatmap";
      x: number;
      y: number;
      month: string;
      occupation: string;
      value: number;
    }
  | null;

function monthToDate(month: string): Date {
  return new Date(`${month}-01T12:00:00`);
}

function heatmapRowsForCategory(
  heatmap: JobHeatmapRow[],
  category: JobCategoryId,
): { occupation: string; categoryLabel: string; rows: JobHeatmapRow[] }[] {
  if (category !== "all") {
    const label = JOB_CATEGORY_LABELS[category];
    const occupations = [
      ...new Set(
        heatmap.filter((r) => r.category === label).map((r) => r.occupation),
      ),
    ].sort();
    return occupations.map((occupation) => ({
      occupation,
      categoryLabel: label,
      rows: heatmap.filter(
        (r) => r.category === label && r.occupation === occupation,
      ),
    }));
  }

  const result: {
    occupation: string;
    categoryLabel: string;
    rows: JobHeatmapRow[];
  }[] = [];

  for (const id of JOB_CATEGORY_IDS) {
    const label = JOB_CATEGORY_LABELS[id];
    const occRows = heatmap.filter((r) => r.category === label);
    const byOcc = new Map<string, JobHeatmapRow[]>();
    for (const r of occRows) {
      if (!byOcc.has(r.occupation)) byOcc.set(r.occupation, []);
      byOcc.get(r.occupation)!.push(r);
    }
    const ranked = [...byOcc.entries()]
      .map(([occupation, rows]) => {
        const latest = rows.sort((a, b) => b.month.localeCompare(a.month))[0];
        return { occupation, rows, score: latest?.posting_index ?? 0 };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    for (const { occupation, rows } of ranked) {
      result.push({ occupation, categoryLabel: label, rows });
    }
  }
  return result;
}

function isMonthInHighlight(
  month: string,
  highlight: JobInsightHighlight | null,
): boolean {
  if (!highlight) return false;
  if (highlight.type === "month") return highlight.month === month;
  if (highlight.type === "range") {
    return month >= highlight.startMonth && month <= highlight.endMonth;
  }
  if (highlight.type === "occupation" && highlight.month) {
    return highlight.month === month;
  }
  return false;
}

function isOccupationHighlighted(
  occupation: string,
  highlight: JobInsightHighlight | null,
): boolean {
  if (!highlight || highlight.type !== "occupation") return false;
  return highlight.occupation === occupation;
}

export function JobMarketChart({
  trends,
  heatmap,
  category,
  highlight,
  brushRange = null,
  scrubMonth = null,
  models = [],
  drillDown = null,
  onBrushChange,
  onScrubMonth,
  onOccupationSelect,
}: JobMarketChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);
  const [zoomYear, setZoomYear] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState>(null);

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

  useEffect(() => {
    setZoomYear(null);
  }, [category]);

  const plotLeft = PLOT_LEFT + HEATMAP_LABEL_W;
  const plotRight = width - PLOT_RIGHT_PAD;
  const plotWidth = Math.max(200, plotRight - plotLeft);

  const dateToX = useMemo(
    () => createZoomedDateToX(plotLeft, plotRight, zoomYear),
    [plotLeft, plotRight, zoomYear],
  );

  const yMax = useMemo(() => {
    const labels =
      category === "all"
        ? JOB_CATEGORY_IDS.map((id) => JOB_CATEGORY_LABELS[id])
        : [JOB_CATEGORY_LABELS[category]];
    const values = trends
      .filter((r) => labels.includes(r.category))
      .map((r) => r.posting_index);
    return Math.max(120, Math.ceil((Math.max(...values, 100) + 20) / 25) * 25);
  }, [trends, category]);

  const yScale = useMemo(
    () =>
      scaleLinear()
        .domain([0, yMax])
        .range([LINE_HEIGHT - 24, MARGIN_TOP]),
    [yMax],
  );

  const lineSeries = useMemo(() => {
    if (category === "all") {
      return JOB_CATEGORY_IDS.map((id) => ({
        id,
        label: JOB_CATEGORY_LABELS[id],
        color: ALL_CATEGORY_LINE_COLORS[id],
        points: trends
          .filter((r) => r.category === JOB_CATEGORY_LABELS[id])
          .sort((a, b) => a.month.localeCompare(b.month)),
        bold: false,
      }));
    }
    const label = JOB_CATEGORY_LABELS[category];
    return [
      {
        id: category,
        label,
        color: JOB_CATEGORY_COLORS[category].line,
        points: trends
          .filter((r) => r.category === label)
          .sort((a, b) => a.month.localeCompare(b.month)),
        bold: true,
      },
    ];
  }, [trends, category]);

  const linePath = useMemo(() => {
    const gen = line<JobTrendRow>()
      .x((d) => dateToX(monthToDate(d.month)))
      .y((d) => yScale(d.posting_index));
    return gen;
  }, [dateToX, yScale]);

  const heatmapData = useMemo(
    () => heatmapRowsForCategory(heatmap, category),
    [heatmap, category],
  );

  const allMonths = useMemo(
    () => [...new Set(trends.map((r) => r.month))].sort(),
    [trends],
  );

  const months = useMemo(
    () => allMonths.filter((m) => monthInRange(m, brushRange)),
    [allMonths, brushRange],
  );

  const brushStripValues = useMemo(() => {
    return allMonths.map((month) => {
      if (category === "all") {
        return trends
          .filter((r) => r.month === month)
          .reduce((s, r) => s + r.posting_index, 0);
      }
      const label = JOB_CATEGORY_LABELS[category];
      return (
        trends.find((r) => r.month === month && r.category === label)
          ?.posting_index ?? 0
      );
    });
  }, [allMonths, trends, category]);

  const heatmapColor = useCallback(
    (value: number, min: number, max: number) => {
      const t = max === min ? 0.5 : (value - min) / (max - min);
      const parse = (hex: string) => [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16),
      ];
      const colors =
        category === "all"
          ? { light: [232, 234, 237], dark: [107, 114, 128] }
          : {
              light: parse(JOB_CATEGORY_COLORS[category].light),
              dark: parse(JOB_CATEGORY_COLORS[category].dark),
            };
      const r = Math.round(
        colors.light[0] + t * (colors.dark[0] - colors.light[0]),
      );
      const g = Math.round(
        colors.light[1] + t * (colors.dark[1] - colors.light[1]),
      );
      const b = Math.round(
        colors.light[2] + t * (colors.dark[2] - colors.light[2]),
      );
      return `rgb(${r},${g},${b})`;
    },
    [category],
  );

  const heatmapMinMax = useMemo(() => {
    const vals = heatmapData.flatMap((d) => d.rows.map((r) => r.posting_index));
    if (vals.length === 0) return { min: 0, max: 100 };
    return { min: Math.min(...vals), max: Math.max(...vals) };
  }, [heatmapData]);

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let v = 0; v <= yMax; v += 50) ticks.push(v);
    return ticks;
  }, [yMax]);

  const onWheel = useCallback(
    (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = event.clientX - rect.left;
      const t = (x - plotLeft) / plotWidth;
      const ms =
        STORY_START.getTime() +
        t * (STORY_END.getTime() - STORY_START.getTime());
      const year = new Date(ms).getFullYear();
      if (event.deltaY < 0) setZoomYear(year);
      else setZoomYear(null);
    },
    [plotLeft, plotWidth],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onWheel]);

  const heatmapHeight = heatmapData.length * HEATMAP_ROW + 40;
  const crosshairMonth = scrubMonth ?? null;

  const scrubDelta = useMemo(() => {
    if (!scrubMonth || category === "all") return null;
    const label = JOB_CATEGORY_LABELS[category];
    const series = trends.filter((r) => r.category === label);
    const at = series.find((r) => r.month === scrubMonth)?.posting_index;
    const base = series.find((r) => r.month === BASELINE_MONTH)?.posting_index;
    const ai = series.find((r) => r.month === AI_ACCELERATION_MONTH)
      ?.posting_index;
    if (at == null || base == null) return null;
    const vsBase = ((at - base) / base) * 100;
    const vsAi = ai != null ? ((at - ai) / ai) * 100 : null;
    return { vsBase, vsAi };
  }, [scrubMonth, category, trends]);

  const events = TIMELINE_EVENTS.filter((e) => EVENT_IDS.has(e.id));

  const handleLineScrub = (clientX: number) => {
    if (!onScrubMonth) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const month = nearestMonthFromX(allMonths, clientX, rect.left, dateToX);
    onScrubMonth(month);
  };

  return (
    <div ref={containerRef} className="viz-chart-stack w-full select-none">
      <div className="viz-chart-panel">
        <h3 className="viz-chart-panel-title">
          Posting index by sector (March 2020 = 100)
        </h3>
        <svg
          width={width}
          height={LINE_HEIGHT + 28}
          className="overflow-visible"
          role="img"
          aria-label="Job posting trends"
        >
          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={plotLeft}
                x2={plotRight}
                y1={yScale(tick)}
                y2={yScale(tick)}
                stroke="#eeeeee"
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

          {events.map((event) => {
            const x = dateToX(event.date);
            return (
              <g key={event.id}>
                <line
                  x1={x}
                  x2={x}
                  y1={MARGIN_TOP}
                  y2={LINE_HEIGHT - 20}
                  stroke={event.id === "covid" ? "#c45c5c" : "#5a7a9a"}
                  strokeDasharray="3 4"
                />
                <text
                  x={x}
                  y={MARGIN_TOP - 6}
                  textAnchor="middle"
                  className="fill-text-muted text-[9px]"
                >
                  {event.id === "covid" ? "Covid" : "ChatGPT"}
                </text>
              </g>
            );
          })}

          {highlight?.type === "range" ? (
            <rect
              x={dateToX(monthToDate(highlight.startMonth))}
              y={MARGIN_TOP}
              width={Math.max(
                2,
                dateToX(monthToDate(highlight.endMonth)) -
                  dateToX(monthToDate(highlight.startMonth)),
              )}
              height={LINE_HEIGHT - MARGIN_TOP - 24}
              fill="rgba(100,100,100,0.08)"
              pointerEvents="none"
            />
          ) : null}

          {lineSeries.map((series) => {
            const filtered = series.points.filter((p) =>
              monthInRange(p.month, brushRange),
            );
            const pathD = linePath(filtered);
            if (!pathD) return null;
            return (
              <path
                key={series.id}
                d={pathD}
                fill="none"
                stroke={series.color}
                strokeWidth={series.bold ? 2.5 : 1.5}
                strokeOpacity={series.bold ? 1 : 0.8}
              />
            );
          })}

          <CrosshairScrubber
            month={crosshairMonth}
            plotLeft={plotLeft}
            plotTop={MARGIN_TOP}
            plotBottom={LINE_HEIGHT - 20}
            dateToX={dateToX}
          />

          {scrubDelta ? (
            <text
              x={plotRight}
              y={MARGIN_TOP + 10}
              textAnchor="end"
              className="fill-text-secondary text-[10px]"
            >
              {formatMonthShort(scrubMonth!)}:{" "}
              {scrubDelta.vsBase > 0 ? "+" : ""}
              {scrubDelta.vsBase.toFixed(0)}% vs Mar 2020
              {scrubDelta.vsAi != null
                ? ` · ${scrubDelta.vsAi > 0 ? "+" : ""}${scrubDelta.vsAi.toFixed(0)}% vs Nov 2022`
                : ""}
            </text>
          ) : null}

          <rect
            x={plotLeft}
            y={MARGIN_TOP}
            width={plotRight - plotLeft}
            height={LINE_HEIGHT - MARGIN_TOP - 20}
            fill="transparent"
            className="cursor-crosshair"
            onMouseMove={(e) => handleLineScrub(e.clientX)}
            onMouseLeave={() => onScrubMonth?.(null)}
          />

          {TIMELINE_YEARS.map((year) => (
            <text
              key={year}
              x={yearLabelX(year, plotLeft, plotRight, zoomYear)}
              y={LINE_HEIGHT + 12}
              textAnchor="middle"
              className="cursor-pointer fill-text-muted text-[10px] hover:fill-text-primary"
              onClick={() =>
                setZoomYear((prev) => (prev === year ? null : year))
              }
            >
              {year}
            </text>
          ))}
        </svg>

        {onBrushChange ? (
          <BrushStrip
            months={allMonths}
            values={brushStripValues}
            plotLeft={plotLeft}
            width={width}
            dateToX={dateToX}
            range={brushRange}
            onChange={onBrushChange}
            label="Drag to focus a time range (filters heatmap below)"
          />
        ) : null}
      </div>

      {models.length > 0 ? (
        <div className="viz-chart-panel">
          <ModelReleaseMiniTimeline
            models={models}
            plotLeft={plotLeft}
            plotRight={plotRight}
            zoomYear={zoomYear}
          />
        </div>
      ) : null}

      <div className="viz-chart-panel">
        <h3 className="viz-chart-panel-title">
          {category === "all"
            ? "Top occupations by sector"
            : `${JOB_CATEGORY_LABELS[category]} — occupation heatmap`}
        </h3>
        <svg
          width={width}
          height={heatmapHeight}
          className="overflow-visible"
          role="img"
          aria-label="Occupation heatmap"
        >
          {heatmapData.map((rowData, rowIndex) => {
            const y0 = 28 + rowIndex * HEATMAP_ROW;
            const label =
              category === "all"
                ? `${rowData.categoryLabel.split(" ")[0]} · ${rowData.occupation}`
                : rowData.occupation;
            const occHighlight = isOccupationHighlighted(
              rowData.occupation,
              highlight,
            );
            const isSelected = drillDown?.occupation === rowData.occupation;
            const rowCategoryId = categoryIdFromLabel(rowData.categoryLabel);

            const handleRowSelect = () => {
              if (!onOccupationSelect || !rowCategoryId) return;
              onOccupationSelect({
                categoryId: rowCategoryId,
                occupation: rowData.occupation,
              });
            };

            return (
              <g key={`${rowData.occupation}-${rowIndex}`}>
                <text
                  x={8}
                  y={y0 + HEATMAP_ROW / 2}
                  dominantBaseline="middle"
                  className={`cursor-pointer text-[10px] ${isSelected || occHighlight ? "fill-text-primary font-medium" : "fill-text-secondary"}`}
                  onClick={handleRowSelect}
                >
                  {label.length > 28 ? `${label.slice(0, 26)}…` : label}
                </text>
                {months.map((month) => {
                  const cell = rowData.rows.find((r) => r.month === month);
                  if (!cell) return null;
                  const x0 = dateToX(monthToDate(month));
                  const nextMonth = months[months.indexOf(month) + 1];
                  const x1 = nextMonth
                    ? dateToX(monthToDate(nextMonth))
                    : x0 + 8;
                  const cellW = Math.max(1, x1 - x0 - 1);
                  const highlighted =
                    isMonthInHighlight(month, highlight) || occHighlight;

                  return (
                    <rect
                      key={month}
                      x={x0}
                      y={y0}
                      width={cellW}
                      height={HEATMAP_ROW - 2}
                      fill={heatmapColor(
                        cell.posting_index,
                        heatmapMinMax.min,
                        heatmapMinMax.max,
                      )}
                      stroke={highlighted ? "#111" : "transparent"}
                      strokeWidth={highlighted ? 1 : 0}
                      className="cursor-pointer"
                      onClick={handleRowSelect}
                      onMouseEnter={(e) => {
                        const r = (
                          e.target as SVGRectElement
                        ).getBoundingClientRect();
                        const parent =
                          containerRef.current?.getBoundingClientRect();
                        if (!parent) return;
                        setTooltip({
                          kind: "heatmap",
                          x: r.left - parent.left + cellW / 2,
                          y: r.top - parent.top,
                          month,
                          occupation: rowData.occupation,
                          value: cell.posting_index,
                        });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {tooltip ? (
        <div
          className="pointer-events-none absolute z-20 rounded-md border border-border bg-white px-2.5 py-1.5 text-xs shadow-md"
          style={{
            left: tooltip.x,
            top: tooltip.y - 8,
            transform: "translate(-50%, -100%)",
          }}
        >
          {tooltip.kind === "line" ? (
            <>
              <div className="font-medium">{formatMonthShort(tooltip.month)}</div>
              <div className="text-text-secondary">{tooltip.category}</div>
              <div className="tabular-nums">Index {tooltip.value.toFixed(1)}</div>
            </>
          ) : (
            <>
              <div className="font-medium">{tooltip.occupation}</div>
              <div className="text-text-secondary">
                {formatMonthShort(tooltip.month)}
              </div>
              <div className="tabular-nums">Index {tooltip.value.toFixed(1)}</div>
            </>
          )}
        </div>
      ) : null}

      <JobChartLegend category={category} />
      <p className="text-center text-[11px] text-text-muted">
        Hover the line chart to scrub months · Click heatmap cells to select an
        occupation · ⌘+scroll to zoom a year
      </p>
    </div>
  );
}
