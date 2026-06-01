import {
  JOB_CATEGORY_IDS,
  JOB_CATEGORY_LABELS,
  categoryIdFromLabel,
  type JobCategoryId,
} from "@/lib/data/jobCategories";
import type { JobHeatmapRow, JobTrendRow } from "@/lib/data/loadJobPostings";

export const BASELINE_MONTH = "2020-03";
export const AI_ACCELERATION_MONTH = "2022-11";

export type JobInsightHighlight =
  | { type: "month"; month: string }
  | { type: "range"; startMonth: string; endMonth: string }
  | { type: "occupation"; occupation: string; month?: string };

export type JobInsightCard = {
  id: string;
  title: string;
  explanation: string;
  value: string;
  calculation: string;
  highlight: JobInsightHighlight;
};

export type JobCategoryInsights = {
  categoryId: Exclude<JobCategoryId, "all">;
  categoryLabel: string;
  cards: JobInsightCard[];
  interestingFact: string;
};

export type JobMarketInsights = {
  byCategory: Record<Exclude<JobCategoryId, "all">, JobCategoryInsights>;
  latestMonth: string;
};

function formatIndex(value: number): string {
  return value.toFixed(0);
}

function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(0)}%`;
}

function formatMonthLabel(month: string): string {
  const [year, mo] = month.split("-");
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
  return `${names[Number(mo) - 1]} ${year}`;
}

function trendForCategory(
  trends: JobTrendRow[],
  categoryLabel: string,
): JobTrendRow[] {
  return trends
    .filter((r) => r.category === categoryLabel)
    .sort((a, b) => a.month.localeCompare(b.month));
}

function valueAtMonth(series: JobTrendRow[], month: string): number | null {
  const row = series.find((r) => r.month === month);
  return row ? row.posting_index : null;
}

function latestRow(series: JobTrendRow[]): JobTrendRow {
  return series[series.length - 1];
}

function peakRow(series: JobTrendRow[]): JobTrendRow {
  return series.reduce((best, row) =>
    row.posting_index > best.posting_index ? row : best,
  );
}

function percentChange(from: number, to: number): number {
  if (from === 0) return 0;
  return ((to - from) / from) * 100;
}

function topOccupationVsBaseline(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  baselineMonth: string,
  latestMonth: string,
): { occupation: string; change: number } | null {
  const occupations = [
    ...new Set(
      heatmap.filter((r) => r.category === categoryLabel).map((r) => r.occupation),
    ),
  ];
  let best: { occupation: string; change: number } | null = null;

  for (const occupation of occupations) {
    const rows = heatmap.filter(
      (r) => r.category === categoryLabel && r.occupation === occupation,
    );
    const base = rows.find((r) => r.month === baselineMonth)?.posting_index;
    const latest = rows.find((r) => r.month === latestMonth)?.posting_index;
    if (base == null || latest == null || base === 0) continue;
    const change = percentChange(base, latest);
    if (!best || change > best.change) {
      best = { occupation, change };
    }
  }
  return best;
}

function strongestRetentionOccupation(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  aiMonth: string,
  latestMonth: string,
): { occupation: string; change: number } | null {
  const occupations = [
    ...new Set(
      heatmap.filter((r) => r.category === categoryLabel).map((r) => r.occupation),
    ),
  ];
  let best: { occupation: string; change: number } | null = null;

  for (const occupation of occupations) {
    const rows = heatmap.filter(
      (r) => r.category === categoryLabel && r.occupation === occupation,
    );
    const atAi = rows.find((r) => r.month === aiMonth)?.posting_index;
    const latest = rows.find((r) => r.month === latestMonth)?.posting_index;
    if (atAi == null || latest == null) continue;
    const change = percentChange(atAi, latest);
    if (!best || change > best.change) {
      best = { occupation, change };
    }
  }
  return best;
}

function topGrowthOccupations(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  startMonth: string,
  endMonth: string,
  limit = 2,
): string[] {
  const occupations = [
    ...new Set(
      heatmap.filter((r) => r.category === categoryLabel).map((r) => r.occupation),
    ),
  ];
  const ranked = occupations
    .map((occupation) => {
      const rows = heatmap.filter(
        (r) => r.category === categoryLabel && r.occupation === occupation,
      );
      const start = rows.find((r) => r.month === startMonth)?.posting_index;
      const end = rows.find((r) => r.month === endMonth)?.posting_index;
      if (start == null || end == null) return null;
      return { occupation, change: percentChange(start, end) };
    })
    .filter((x): x is { occupation: string; change: number } => x != null)
    .sort((a, b) => b.change - a.change);

  return ranked.slice(0, limit).map((r) => r.occupation);
}

function topGrowthOccupationChange(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  startMonth: string,
  endMonth: string,
): { occupation: string; change: number } | null {
  const occupations = [
    ...new Set(
      heatmap.filter((r) => r.category === categoryLabel).map((r) => r.occupation),
    ),
  ];
  let best: { occupation: string; change: number } | null = null;

  for (const occupation of occupations) {
    const rows = heatmap.filter(
      (r) => r.category === categoryLabel && r.occupation === occupation,
    );
    const start = rows.find((r) => r.month === startMonth)?.posting_index;
    const end = rows.find((r) => r.month === endMonth)?.posting_index;
    if (start == null || end == null) continue;
    const change = percentChange(start, end);
    if (!best || change > best.change) {
      best = { occupation, change };
    }
  }
  return best;
}

function buildKnowledgeInsights(
  series: JobTrendRow[],
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  latestMonth: string,
): JobCategoryInsights {
  const peak = peakRow(series);
  const latest = latestRow(series);
  const atAi = valueAtMonth(series, AI_ACCELERATION_MONTH) ?? latest.posting_index;
  const atBaseline =
    valueAtMonth(series, BASELINE_MONTH) ?? series[0]?.posting_index ?? 100;
  const decline = percentChange(atAi, latest.posting_index);
  const vsBaseline = percentChange(atBaseline, latest.posting_index);
  const factOcc = topOccupationVsBaseline(
    heatmap,
    categoryLabel,
    BASELINE_MONTH,
    latestMonth,
  );

  return {
    categoryId: "knowledge",
    categoryLabel,
    interestingFact: factOcc
      ? `${factOcc.occupation} postings in ${formatMonthLabel(latestMonth)} are ${formatPercent(factOcc.change)} vs ${formatMonthLabel(BASELINE_MONTH)}.`
      : `Category index in ${formatMonthLabel(latestMonth)} vs March 2020 baseline.`,
    cards: [
      {
        id: "peak",
        title: "Peak for knowledge work",
        explanation: `Knowledge work postings peaked in ${formatMonthLabel(peak.month)}.`,
        value: formatIndex(peak.posting_index),
        calculation: `Max monthly category index across ${categoryLabel}`,
        highlight: { type: "month", month: peak.month },
      },
      {
        id: "post-ai-decline",
        title: "Post-AI acceleration decline",
        explanation: `After AI acceleration began in late 2022, knowledge work postings changed ${formatPercent(decline)} by ${formatMonthLabel(latestMonth)}.`,
        value: formatPercent(decline),
        calculation: `Index at ${AI_ACCELERATION_MONTH} vs ${latestMonth}`,
        highlight: {
          type: "range",
          startMonth: AI_ACCELERATION_MONTH,
          endMonth: latestMonth,
        },
      },
      {
        id: "at-scale",
        title: "Knowledge work at scale",
        explanation: `As of ${formatMonthLabel(latestMonth)}, the knowledge work index is ${formatPercent(vsBaseline)} vs the March 2020 baseline.`,
        value: formatIndex(latest.posting_index),
        calculation: `Latest index vs ${BASELINE_MONTH} baseline`,
        highlight: { type: "month", month: latestMonth },
      },
    ],
  };
}

function buildCareInsights(
  series: JobTrendRow[],
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  latestMonth: string,
): JobCategoryInsights {
  const latest = latestRow(series);
  const atAi = valueAtMonth(series, AI_ACCELERATION_MONTH) ?? latest.posting_index;
  const atBaseline =
    valueAtMonth(series, BASELINE_MONTH) ?? series[0]?.posting_index ?? 100;
  const changeSinceAi = percentChange(atAi, latest.posting_index);
  const vsBaseline = percentChange(atBaseline, latest.posting_index);
  const retention = strongestRetentionOccupation(
    heatmap,
    categoryLabel,
    AI_ACCELERATION_MONTH,
    latestMonth,
  );
  const factOcc = topOccupationVsBaseline(
    heatmap,
    categoryLabel,
    BASELINE_MONTH,
    latestMonth,
  );

  return {
    categoryId: "care",
    categoryLabel,
    interestingFact: factOcc
      ? `${factOcc.occupation} is ${formatPercent(factOcc.change)} vs March 2020 in ${formatMonthLabel(latestMonth)}.`
      : `Care & service index remains ${formatPercent(vsBaseline)} vs March 2020.`,
    cards: [
      {
        id: "resilience",
        title: "Care & service resilience",
        explanation: `Care & service postings are ${formatPercent(vsBaseline)} vs the March 2020 baseline as of ${formatMonthLabel(latestMonth)}.`,
        value: formatPercent(vsBaseline),
        calculation: `Latest vs ${BASELINE_MONTH}`,
        highlight: { type: "month", month: latestMonth },
      },
      {
        id: "post-ai-stable",
        title: "Stable demand after AI acceleration",
        explanation: `Since ${formatMonthLabel(AI_ACCELERATION_MONTH)}, the category index changed ${formatPercent(changeSinceAi)}.`,
        value: formatPercent(changeSinceAi),
        calculation: `${AI_ACCELERATION_MONTH} to ${latestMonth}`,
        highlight: {
          type: "range",
          startMonth: AI_ACCELERATION_MONTH,
          endMonth: latestMonth,
        },
      },
      {
        id: "retention",
        title: "Strongest retention occupation",
        explanation: retention
          ? `${retention.occupation} held up best since late 2022 (${formatPercent(retention.change)}).`
          : "Occupation-level retention vs late 2022.",
        value: retention ? formatPercent(retention.change) : "—",
        calculation: "Max % change from Nov 2022 to latest by occupation",
        highlight: retention
          ? {
              type: "occupation",
              occupation: retention.occupation,
              month: latestMonth,
            }
          : { type: "range", startMonth: AI_ACCELERATION_MONTH, endMonth: latestMonth },
      },
    ],
  };
}

function buildTechInsights(
  series: JobTrendRow[],
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  latestMonth: string,
): JobCategoryInsights {
  const latest = latestRow(series);
  const atBaseline =
    valueAtMonth(series, BASELINE_MONTH) ?? series[0]?.posting_index ?? 100;
  const vsBaseline = percentChange(atBaseline, latest.posting_index);
  const peak = peakRow(series);
  const growthWindowStart = AI_ACCELERATION_MONTH;
  const changeInWindow = percentChange(
    valueAtMonth(series, growthWindowStart) ?? atBaseline,
    latest.posting_index,
  );
  const drivers = topGrowthOccupations(
    heatmap,
    categoryLabel,
    growthWindowStart,
    latestMonth,
  );
  const topDriverChange = topGrowthOccupationChange(
    heatmap,
    categoryLabel,
    growthWindowStart,
    latestMonth,
  );
  const factOcc = topOccupationVsBaseline(
    heatmap,
    categoryLabel,
    BASELINE_MONTH,
    latestMonth,
  );

  return {
    categoryId: "tech",
    categoryLabel,
    interestingFact: factOcc
      ? `${factOcc.occupation} leads growth vs March 2020 (${formatPercent(factOcc.change)}).`
      : `Tech & engineering index is ${formatPercent(vsBaseline)} vs March 2020.`,
    cards: [
      {
        id: "keeps-growing",
        title: "Tech & engineering trajectory",
        explanation: `Tech & engineering index is ${formatPercent(vsBaseline)} vs March 2020 as of ${formatMonthLabel(latestMonth)}.`,
        value: formatIndex(latest.posting_index),
        calculation: `Latest vs ${BASELINE_MONTH}`,
        highlight: { type: "month", month: latestMonth },
      },
      {
        id: "growth-period",
        title: "Highest growth period",
        explanation: `Since ${formatMonthLabel(AI_ACCELERATION_MONTH)}, the category index changed ${formatPercent(changeInWindow)}.`,
        value: formatPercent(changeInWindow),
        calculation: `${AI_ACCELERATION_MONTH} to ${latestMonth}`,
        highlight: {
          type: "range",
          startMonth: AI_ACCELERATION_MONTH,
          endMonth: latestMonth,
        },
      },
      {
        id: "drivers",
        title: "Occupations driving growth",
        explanation:
          drivers.length > 0
            ? `Top contributors since late 2022: ${drivers.join(", ")}.`
            : "Occupations with largest index gains since late 2022.",
        value: topDriverChange
          ? formatPercent(topDriverChange.change)
          : "—",
        calculation: "Top occupations by % change since Nov 2022",
        highlight: drivers[0]
          ? { type: "occupation", occupation: drivers[0] }
          : {
              type: "range",
              startMonth: AI_ACCELERATION_MONTH,
              endMonth: latestMonth,
            },
      },
    ],
  };
}

function buildCategoryInsights(
  categoryId: Exclude<JobCategoryId, "all">,
  trends: JobTrendRow[],
  heatmap: JobHeatmapRow[],
  latestMonth: string,
): JobCategoryInsights {
  const categoryLabel = JOB_CATEGORY_LABELS[categoryId];
  const series = trendForCategory(trends, categoryLabel);

  switch (categoryId) {
    case "knowledge":
      return buildKnowledgeInsights(series, heatmap, categoryLabel, latestMonth);
    case "care":
      return buildCareInsights(series, heatmap, categoryLabel, latestMonth);
    case "tech":
      return buildTechInsights(series, heatmap, categoryLabel, latestMonth);
  }
}

export function buildJobMarketInsights(
  trends: JobTrendRow[],
  heatmap: JobHeatmapRow[],
): JobMarketInsights {
  const latestMonth =
    trends.map((r) => r.month).sort().at(-1) ?? "2026-04";

  const byCategory = {} as Record<
    Exclude<JobCategoryId, "all">,
    JobCategoryInsights
  >;

  for (const id of JOB_CATEGORY_IDS) {
    byCategory[id] = buildCategoryInsights(id, trends, heatmap, latestMonth);
  }

  return { byCategory, latestMonth };
}

function buildAllInsights(
  trends: JobTrendRow[],
  latestMonth: string,
): JobCategoryInsights {
  const cards: JobInsightCard[] = JOB_CATEGORY_IDS.map((id) => {
    const label = JOB_CATEGORY_LABELS[id];
    const series = trendForCategory(trends, label);
    const latest = latestRow(series);
    const atBaseline =
      valueAtMonth(series, BASELINE_MONTH) ?? series[0]?.posting_index ?? 100;
    const vsBaseline = percentChange(atBaseline, latest.posting_index);

    return {
      id: `summary-${id}`,
      title: label,
      explanation: `${label} index is ${formatPercent(vsBaseline)} vs March 2020 as of ${formatMonthLabel(latestMonth)}.`,
      value: formatIndex(latest.posting_index),
      calculation: `Latest category index vs ${BASELINE_MONTH}`,
      highlight: { type: "month", month: latestMonth },
    };
  });

  return {
    categoryId: "knowledge",
    categoryLabel: "All sectors",
    cards,
    interestingFact: `Compare three sector indices through ${formatMonthLabel(latestMonth)}—knowledge work, care & service, and tech & engineering.`,
  };
}

export function insightsForCategory(
  insights: JobMarketInsights,
  category: JobCategoryId,
  trends?: JobTrendRow[],
): JobCategoryInsights {
  if (category === "all" && trends) {
    return buildAllInsights(trends, insights.latestMonth);
  }
  if (category === "all") {
    return {
      ...insights.byCategory.knowledge,
      categoryLabel: "All sectors",
    };
  }
  return insights.byCategory[category];
}

export function getMajorModelReleases<
  T extends {
    model_name: string;
    organization: string;
    release_date: Date;
    capability_rank: number;
    frontier_model: boolean;
  },
>(models: T[]): T[] {
  const wellKnown = /chatgpt|gpt-4|gpt-3\.5|claude 3|claude 3\.5|o1|o3/i;
  return models
    .filter(
      (m) =>
        m.frontier_model ||
        m.capability_rank <= 15 ||
        wellKnown.test(m.model_name),
    )
    .sort((a, b) => a.release_date.getTime() - b.release_date.getTime())
    .filter((m, i, arr) => {
      const month = m.release_date.toISOString().slice(0, 7);
      const prev = arr[i - 1];
      if (!prev) return true;
      const prevMonth = prev.release_date.toISOString().slice(0, 7);
      if (prevMonth === month && prev.organization === m.organization) {
        return m.capability_rank < prev.capability_rank;
      }
      return true;
    })
    .slice(0, 12);
}

export { categoryIdFromLabel };
