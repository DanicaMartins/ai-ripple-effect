"use client";

import { useCallback, useMemo, useState } from "react";
import { scaleTime } from "d3";

export const STORY_DOMAIN_START = new Date("2020-01-01");
export const STORY_DOMAIN_END = new Date("2026-12-31T23:59:59");
export const PLOT_LEFT = 24;
export const PLOT_RIGHT_PADDING = 24;
export const Y_AXIS_GUTTER = 48;

const MONTH_THRESHOLD_MS = 18 * 30 * 24 * 60 * 60 * 1000;
const ZOOM_IN_FACTOR = 1.4;
const ZOOM_OUT_FACTOR = 1 / ZOOM_IN_FACTOR;
const MIN_ZOOM_SCALE = 1;
const MAX_ZOOM_SCALE = 12;
const IS_ZOOMED_EPSILON = 1.01;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function domainSpanMs(start: Date, end: Date) {
  return end.getTime() - start.getTime();
}

function centerDateFromPan(
  domainStart: Date,
  domainEnd: Date,
  panPx: number,
  viewportWidth: number,
  timeRangeWidth: number,
) {
  const centerX = PLOT_LEFT + panPx + viewportWidth / 2;
  const t = clamp((centerX - PLOT_LEFT) / timeRangeWidth, 0, 1);
  const ms = domainStart.getTime() + t * domainSpanMs(domainStart, domainEnd);
  return new Date(ms);
}

function dateAtPointer(
  domainStart: Date,
  domainEnd: Date,
  panPx: number,
  pointerX: number,
  timeRangeWidth: number,
) {
  const x = panPx + pointerX;
  const t = clamp((x - PLOT_LEFT) / timeRangeWidth, 0, 1);
  const ms = domainStart.getTime() + t * domainSpanMs(domainStart, domainEnd);
  return new Date(ms);
}

export type TimelineViewportState = {
  domainStart: Date;
  domainEnd: Date;
  panPx: number;
  zoomYear: number | null;
  zoomScale: number;
  plotWidth: number;
  timeRangeWidth: number;
  contentWidth: number;
  maxPan: number;
  isZoomed: boolean;
  useMonthTicks: boolean;
  dateToX: (date: Date) => number;
  setPanPx: (value: number | ((prev: number) => number)) => void;
  setZoomYear: (year: number | null) => void;
  resetTimeline: () => void;
  zoomIn: (viewportWidth: number, pointerX?: number) => void;
  zoomOut: (viewportWidth: number, pointerX?: number) => void;
  focusDomain: (start: Date, end: Date) => void;
  focusSurgeBand: (start: Date, end: Date) => void;
  zoomToYear: (year: number) => void;
  centerOnDate: (date: Date) => void;
  isFullStory: boolean;
};

export function useTimelineViewport(
  viewportWidth: number,
): TimelineViewportState {
  const [domainStart, setDomainStart] = useState(STORY_DOMAIN_START);
  const [domainEnd, setDomainEnd] = useState(STORY_DOMAIN_END);
  const [panPx, setPanPx] = useState(0);
  const [zoomYear, setZoomYear] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState(MIN_ZOOM_SCALE);

  const plotWidth = Math.max(200, viewportWidth - PLOT_LEFT - 16);
  const timeRangeWidth = plotWidth * zoomScale;
  const contentWidth = PLOT_LEFT + timeRangeWidth + PLOT_RIGHT_PADDING;
  const maxPan = Math.max(0, contentWidth - viewportWidth);
  const isZoomed = zoomScale > IS_ZOOMED_EPSILON;
  const isFullStory = isFullStoryDomain(domainStart, domainEnd);
  const useMonthTicks =
    !isFullStory && domainSpanMs(domainStart, domainEnd) < MONTH_THRESHOLD_MS;

  const dateToX = useMemo(() => {
    const scale = scaleTime()
      .domain([domainStart, domainEnd])
      .range([PLOT_LEFT, PLOT_LEFT + timeRangeWidth]);
    return (date: Date) => scale(date);
  }, [domainEnd, domainStart, timeRangeWidth]);

  const applyPanClamp = useCallback(
    (next: number) => clamp(next, 0, maxPan),
    [maxPan],
  );

  const resetTimeline = useCallback(() => {
    setDomainStart(STORY_DOMAIN_START);
    setDomainEnd(STORY_DOMAIN_END);
    setZoomYear(null);
    setZoomScale(MIN_ZOOM_SCALE);
    setPanPx(0);
  }, []);

  const zoomIn = useCallback(
    (vw: number, pointerX?: number) => {
      const center =
        pointerX !== undefined
          ? dateAtPointer(
              domainStart,
              domainEnd,
              panPx,
              pointerX,
              timeRangeWidth,
            )
          : centerDateFromPan(
              domainStart,
              domainEnd,
              panPx,
              vw,
              timeRangeWidth,
            );

      const nextScale = clamp(
        zoomScale * ZOOM_IN_FACTOR,
        MIN_ZOOM_SCALE,
        MAX_ZOOM_SCALE,
      );
      if (nextScale <= MIN_ZOOM_SCALE) {
        resetTimeline();
        return;
      }

      const nextTimeRange = plotWidth * nextScale;
      const scale = scaleTime()
        .domain([domainStart, domainEnd])
        .range([PLOT_LEFT, PLOT_LEFT + nextTimeRange]);
      const x = scale(center);
      const nextContent = PLOT_LEFT + nextTimeRange + PLOT_RIGHT_PADDING;
      const nextMax = Math.max(0, nextContent - vw);

      setZoomScale(nextScale);
      setZoomYear(null);
      if (pointerX !== undefined) {
        setPanPx(clamp(x - pointerX, 0, nextMax));
      } else {
        setPanPx(clamp(x - vw / 2, 0, nextMax));
      }
    },
    [
      domainEnd,
      domainStart,
      panPx,
      plotWidth,
      resetTimeline,
      timeRangeWidth,
      zoomScale,
    ],
  );

  const zoomOut = useCallback(
    (vw: number, pointerX?: number) => {
      const nextScale = clamp(
        zoomScale * ZOOM_OUT_FACTOR,
        MIN_ZOOM_SCALE,
        MAX_ZOOM_SCALE,
      );
      if (nextScale <= MIN_ZOOM_SCALE + 0.001) {
        resetTimeline();
        return;
      }

      const center =
        pointerX !== undefined
          ? dateAtPointer(
              domainStart,
              domainEnd,
              panPx,
              pointerX,
              timeRangeWidth,
            )
          : centerDateFromPan(
              domainStart,
              domainEnd,
              panPx,
              vw,
              timeRangeWidth,
            );

      const nextTimeRange = plotWidth * nextScale;
      const scale = scaleTime()
        .domain([domainStart, domainEnd])
        .range([PLOT_LEFT, PLOT_LEFT + nextTimeRange]);
      const x = scale(center);
      const nextContent = PLOT_LEFT + nextTimeRange + PLOT_RIGHT_PADDING;
      const nextMax = Math.max(0, nextContent - vw);

      setZoomScale(nextScale);
      setZoomYear(null);
      if (pointerX !== undefined) {
        setPanPx(clamp(x - pointerX, 0, nextMax));
      } else {
        setPanPx(clamp(x - vw / 2, 0, nextMax));
      }
    },
    [
      domainEnd,
      domainStart,
      panPx,
      plotWidth,
      resetTimeline,
      timeRangeWidth,
      zoomScale,
    ],
  );

  const focusDomain = useCallback(
    (start: Date, end: Date) => {
      const pad = domainSpanMs(start, end) * 0.2;
      const dStart = new Date(start.getTime() - pad);
      const dEnd = new Date(end.getTime() + pad);
      setDomainStart(dStart);
      setDomainEnd(dEnd);
      setZoomYear(null);

      const targetSpan = domainSpanMs(dStart, dEnd);
      const fullSpan = domainSpanMs(STORY_DOMAIN_START, STORY_DOMAIN_END);
      const targetScale = clamp(
        fullSpan / targetSpan,
        MIN_ZOOM_SCALE,
        MAX_ZOOM_SCALE,
      );
      setZoomScale(targetScale);

      const nextTimeRange = plotWidth * targetScale;
      const mid = new Date((start.getTime() + end.getTime()) / 2);
      const scale = scaleTime()
        .domain([dStart, dEnd])
        .range([PLOT_LEFT, PLOT_LEFT + nextTimeRange]);
      const x = scale(mid);
      const nextContent = PLOT_LEFT + nextTimeRange + PLOT_RIGHT_PADDING;
      const nextMax = Math.max(0, nextContent - viewportWidth);
      setPanPx(clamp(x - viewportWidth / 2, 0, nextMax));
    },
    [plotWidth, viewportWidth],
  );

  const zoomToYear = useCallback(
    (year: number) => {
      const start = new Date(`${year}-01-01`);
      const end = new Date(`${year}-12-31T23:59:59`);
      setDomainStart(start);
      setDomainEnd(end);
      setZoomYear(year);

      const fullSpan = domainSpanMs(STORY_DOMAIN_START, STORY_DOMAIN_END);
      const yearSpan = domainSpanMs(start, end);
      const targetScale = clamp(
        (fullSpan / yearSpan) * 0.85,
        MIN_ZOOM_SCALE,
        MAX_ZOOM_SCALE,
      );
      setZoomScale(targetScale);

      const nextTimeRange = plotWidth * targetScale;
      const mid = new Date(`${year}-07-01`);
      const scale = scaleTime()
        .domain([start, end])
        .range([PLOT_LEFT, PLOT_LEFT + nextTimeRange]);
      const x = scale(mid);
      const nextContent = PLOT_LEFT + nextTimeRange + PLOT_RIGHT_PADDING;
      const nextMax = Math.max(0, nextContent - viewportWidth);
      setPanPx(clamp(x - viewportWidth / 2, 0, nextMax));
    },
    [plotWidth, viewportWidth],
  );

  const centerOnDate = useCallback(
    (date: Date) => {
      const scale = scaleTime()
        .domain([domainStart, domainEnd])
        .range([PLOT_LEFT, PLOT_LEFT + timeRangeWidth]);
      const x = scale(date);
      setPanPx(clamp(x - viewportWidth / 2, 0, maxPan));
    },
    [domainEnd, domainStart, maxPan, timeRangeWidth, viewportWidth],
  );

  /** Pan/zoom toward surge window while keeping full 2020–2026 domain. */
  const focusSurgeBand = useCallback(
    (start: Date, end: Date) => {
      setDomainStart(STORY_DOMAIN_START);
      setDomainEnd(STORY_DOMAIN_END);
      setZoomYear(null);

      const baseScale = scaleTime()
        .domain([STORY_DOMAIN_START, STORY_DOMAIN_END])
        .range([PLOT_LEFT, PLOT_LEFT + plotWidth]);
      const x1 = baseScale(start);
      const x2 = baseScale(end);
      const bandWidth = Math.max(x2 - x1, 48);
      const targetScale = clamp(
        (plotWidth * 0.55) / bandWidth,
        MIN_ZOOM_SCALE,
        2.5,
      );

      setZoomScale(targetScale);

      const nextTimeRange = plotWidth * targetScale;
      const mid = new Date((start.getTime() + end.getTime()) / 2);
      const scale = scaleTime()
        .domain([STORY_DOMAIN_START, STORY_DOMAIN_END])
        .range([PLOT_LEFT, PLOT_LEFT + nextTimeRange]);
      const x = scale(mid);
      const nextContent = PLOT_LEFT + nextTimeRange + PLOT_RIGHT_PADDING;
      const nextMax = Math.max(0, nextContent - viewportWidth);
      setPanPx(clamp(x - viewportWidth / 2, 0, nextMax));
    },
    [plotWidth, viewportWidth],
  );

  return {
    domainStart,
    domainEnd,
    panPx,
    zoomYear,
    zoomScale,
    plotWidth,
    timeRangeWidth,
    contentWidth,
    maxPan,
    isZoomed,
    useMonthTicks,
    dateToX,
    setPanPx: (value) => {
      setPanPx((current) => {
        const next = typeof value === "function" ? value(current) : value;
        return applyPanClamp(next);
      });
    },
    setZoomYear,
    resetTimeline,
    zoomIn,
    zoomOut,
    focusDomain,
    focusSurgeBand,
    zoomToYear,
    centerOnDate,
    isFullStory,
  };
}

export function getMonthTicks(start: Date, end: Date): Date[] {
  const ticks: Date[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const endMs = end.getTime();
  while (cursor.getTime() <= endMs) {
    ticks.push(new Date(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return ticks;
}

export function getYearTicks(start: Date, end: Date): number[] {
  const years: number[] = [];
  for (let y = start.getFullYear(); y <= end.getFullYear(); y += 1) {
    if (y >= 2020 && y <= 2026) years.push(y);
  }
  return years;
}

export function getStoryMonthTicks(): Date[] {
  return getMonthTicks(STORY_DOMAIN_START, STORY_DOMAIN_END);
}

export function isFullStoryDomain(start: Date, end: Date): boolean {
  return (
    start.getTime() <= STORY_DOMAIN_START.getTime() + 86400000 &&
    end.getTime() >= STORY_DOMAIN_END.getTime() - 86400000
  );
}
