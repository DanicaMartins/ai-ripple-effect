const STORY_START = new Date("2020-01-01").getTime();
const STORY_END = new Date("2027-01-01").getTime();
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

export type TimelineEvent = {
  id: string;
  date: Date;
  label: string;
};

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "covid",
    date: new Date("2020-03-15"),
    label: "COVID-19 shock",
  },
  {
    id: "chatgpt",
    date: new Date("2022-11-30"),
    label: "ChatGPT public launch",
  },
  {
    id: "gpt4",
    date: new Date("2023-03-14"),
    label: "GPT-4 release",
  },
  {
    id: "frontier-race",
    date: new Date("2024-06-01"),
    label: "Frontier model race accelerates",
  },
  {
    id: "agentic-ai",
    date: new Date("2025-02-01"),
    label: "Agentic AI narrative emerges",
  },
];

function yearStart(year: number): number {
  return new Date(`${year}-01-01`).getTime();
}

function yearEnd(year: number): number {
  return new Date(`${year + 1}-01-01`).getTime();
}

/** Piecewise map: expanded year gets ~52% of plot width; others share the rest. */
export function createZoomedDateToX(
  plotLeft: number,
  plotRight: number,
  zoomYear: number | null,
): (date: Date) => number {
  const width = plotRight - plotLeft;
  if (!zoomYear) {
    return (date: Date) =>
      plotLeft +
      ((date.getTime() - STORY_START) / (STORY_END - STORY_START)) * width;
  }

  const otherYears = YEARS.filter((y) => y !== zoomYear);
  const expandedWidth = width * 0.52;
  const otherWidth = width - expandedWidth;
  const perOther = otherWidth / otherYears.length;

  const segments: { year: number; x0: number; x1: number }[] = [];
  let cursor = plotLeft;

  for (const year of YEARS) {
    const segWidth = year === zoomYear ? expandedWidth : perOther;
    segments.push({ year, x0: cursor, x1: cursor + segWidth });
    cursor += segWidth;
  }

  return (date: Date) => {
    const t = date.getTime();
    const y = date.getFullYear();
    const segment = segments.find((s) => s.year === y) ?? segments[0];
    const yStart = yearStart(segment.year);
    const yEnd = yearEnd(segment.year);
    const local = Math.max(0, Math.min(1, (t - yStart) / (yEnd - yStart)));
    return segment.x0 + local * (segment.x1 - segment.x0);
  };
}

export function yearLabelX(
  year: number,
  plotLeft: number,
  plotRight: number,
  zoomYear: number | null,
): number {
  const mid = new Date(`${year}-07-01`);
  return createZoomedDateToX(plotLeft, plotRight, zoomYear)(mid);
}

export { YEARS as TIMELINE_YEARS };
