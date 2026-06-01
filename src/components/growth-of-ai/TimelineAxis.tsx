"use client";

import {
  getMonthTicks,
  getStoryMonthTicks,
  getYearTicks,
  isFullStoryDomain,
} from "@/hooks/useTimelineViewport";

type TimelineAxisProps = {
  baselineY: number;
  plotLeft: number;
  timeRangeWidth: number;
  domainStart: Date;
  domainEnd: Date;
  dateToX: (date: Date) => number;
  isFullStory: boolean;
  useMonthLabels: boolean;
  zoomYear: number | null;
  onYearClick: (year: number) => void;
  onResetYear: () => void;
};

const TICK_HEIGHT = 7;
const YEAR_TICK_HEIGHT = 11;
const STORY_YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

export function TimelineAxis({
  baselineY,
  plotLeft,
  timeRangeWidth,
  domainStart,
  domainEnd,
  dateToX,
  isFullStory,
  useMonthLabels,
  zoomYear,
  onYearClick,
  onResetYear,
}: TimelineAxisProps) {
  const plotRight = plotLeft + timeRangeWidth;
  const fullStory = isFullStory || isFullStoryDomain(domainStart, domainEnd);

  const monthTicks = fullStory
    ? getStoryMonthTicks()
    : getMonthTicks(domainStart, domainEnd);

  const visibleMonths = monthTicks.filter((d) => {
    const x = dateToX(d);
    return x >= plotLeft - 2 && x <= plotRight + 2;
  });

  const yearLabels = fullStory
    ? STORY_YEARS
    : getYearTicks(domainStart, domainEnd);
  const showYearLabels = fullStory || !useMonthLabels;

  return (
    <g aria-hidden>
      <line
        x1={plotLeft}
        x2={plotRight}
        y1={baselineY}
        y2={baselineY}
        stroke="var(--border)"
        strokeWidth={2}
      />

      {visibleMonths.map((d) => {
        const x = dateToX(d);
        const isJanuary = d.getMonth() === 0;
        const h = isJanuary ? YEAR_TICK_HEIGHT : TICK_HEIGHT;
        return (
          <rect
            key={d.toISOString()}
            x={x - 0.5}
            y={baselineY - h}
            width={1}
            height={h}
            fill="var(--text-muted)"
            opacity={isJanuary ? 0.6 : 0.38}
          />
        );
      })}

      {showYearLabels
        ? yearLabels.map((year) => {
            const x = dateToX(new Date(`${year}-01-01`));
            if (x < plotLeft - 8 || x > plotRight + 8) return null;
            const isZoomed = zoomYear === year;
            return (
              <text
                key={year}
                x={x}
                y={baselineY + 28}
                fill={
                  isZoomed ? "var(--text-primary)" : "var(--text-secondary)"
                }
                fontSize={isZoomed ? 15 : 14}
                fontWeight={isZoomed ? 600 : 500}
                textAnchor="middle"
                style={{ cursor: "pointer" }}
                onClick={() =>
                  isZoomed ? onResetYear() : onYearClick(year)
                }
              >
                {year}
              </text>
            );
          })
        : visibleMonths
            .filter((_, i) => i % 2 === 0)
            .map((d) => (
              <text
                key={`lbl-${d.toISOString()}`}
                x={dateToX(d)}
                y={baselineY + 28}
                fill="var(--text-muted)"
                fontSize={11}
                textAnchor="middle"
              >
                {d.toLocaleDateString("en-US", {
                  month: "short",
                  year: "2-digit",
                })}
              </text>
            ))}
    </g>
  );
}
