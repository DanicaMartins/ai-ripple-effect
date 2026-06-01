import { AI_ACCELERATION_MONTH, BASELINE_MONTH } from "@/lib/data/jobInsights";
import type { JobHeatmapRow } from "@/lib/data/loadJobPostings";
import type { OccupationMetadata } from "@/lib/data/loadOccupationMetadata";

export type OccupationSeriesPoint = {
  month: string;
  posting_index: number;
};

export type OccupationDetailMetrics = {
  occupation: string;
  categoryLabel: string;
  series: OccupationSeriesPoint[];
  latestMonth: string;
  latestIndex: number;
  baselineIndex: number;
  changeVsBaseline: number;
  peakMonth: string;
  peakIndex: number;
  changeFromPeak: number;
  indexAtAiEra: number | null;
  changeSinceAiEra: number | null;
  annotation: string;
  keyRead: string;
};

function percentChange(from: number, to: number): number {
  if (from === 0) return 0;
  return ((to - from) / from) * 100;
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

function valueAtMonth(
  series: OccupationSeriesPoint[],
  month: string,
): number | null {
  return series.find((r) => r.month === month)?.posting_index ?? null;
}

export function getOccupationSeries(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
  occupation: string,
): OccupationSeriesPoint[] {
  return heatmap
    .filter((r) => r.category === categoryLabel && r.occupation === occupation)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((r) => ({ month: r.month, posting_index: r.posting_index }));
}

export function buildOccupationDetailMetrics(
  series: OccupationSeriesPoint[],
  occupation: string,
  categoryLabel: string,
): OccupationDetailMetrics | null {
  if (series.length === 0) return null;

  const latest = series[series.length - 1];
  const peak = series.reduce((best, row) =>
    row.posting_index > best.posting_index ? row : best,
  );
  const baselineIndex =
    valueAtMonth(series, BASELINE_MONTH) ??
    valueAtMonth(series, "2020-01") ??
    series[0].posting_index;
  const indexAtAiEra = valueAtMonth(series, AI_ACCELERATION_MONTH);
  const changeVsBaseline = latest.posting_index - baselineIndex;
  const changeFromPeak = percentChange(peak.posting_index, latest.posting_index);
  const changeSinceAiEra =
    indexAtAiEra != null
      ? percentChange(indexAtAiEra, latest.posting_index)
      : null;

  const peakBeforeAi =
    peak.month < AI_ACCELERATION_MONTH ||
    (peak.month <= "2023-06" && peak.posting_index > (indexAtAiEra ?? 0));

  let annotation: string;
  if (peakBeforeAi && changeFromPeak < -5) {
    annotation =
      "Job demand peaked before the AI-era inflection, then gradually normalized.";
  } else if (changeVsBaseline > 5 && (changeSinceAiEra ?? 0) >= 0) {
    annotation =
      "Postings stayed above the baseline after AI acceleration began.";
  } else if ((changeSinceAiEra ?? 0) > 5) {
    annotation = "Demand continued growing after AI acceleration.";
  } else if (changeVsBaseline < -5) {
    annotation =
      "Postings remain below the early-2020 baseline in the latest month.";
  } else {
    annotation =
      "The occupation index has moved within a moderate band around its baseline.";
  }

  let keyRead: string;
  if (changeFromPeak < -8 && latest.posting_index > baselineIndex) {
    keyRead =
      "Postings have eased from peak levels but remain above the baseline, suggesting sustained demand.";
  } else if (changeFromPeak < -8) {
    keyRead =
      "Postings have declined from their peak and sit closer to or below the baseline.";
  } else if (changeVsBaseline > 10) {
    keyRead =
      "The latest index remains well above the March 2020 baseline, indicating elevated hiring activity.";
  } else if ((changeSinceAiEra ?? 0) > 8) {
    keyRead =
      "Hiring activity strengthened after the AI-era began relative to late 2022.";
  } else {
    keyRead =
      "Recent months show a stable posting index relative to the category’s longer-run pattern.";
  }

  return {
    occupation,
    categoryLabel,
    series,
    latestMonth: latest.month,
    latestIndex: latest.posting_index,
    baselineIndex,
    changeVsBaseline,
    peakMonth: peak.month,
    peakIndex: peak.posting_index,
    changeFromPeak,
    indexAtAiEra,
    changeSinceAiEra,
    annotation,
    keyRead,
  };
}

export function listOccupationsForCategory(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
): string[] {
  return [
    ...new Set(
      heatmap
        .filter((r) => r.category === categoryLabel)
        .map((r) => r.occupation),
    ),
  ].sort((a, b) => a.localeCompare(b));
}

export function defaultOccupationForCategory(
  heatmap: JobHeatmapRow[],
  categoryLabel: string,
): string | null {
  const occupations = listOccupationsForCategory(heatmap, categoryLabel);
  if (occupations.length === 0) return null;

  let best = occupations[0];
  let bestIndex = -Infinity;
  for (const occupation of occupations) {
    const series = getOccupationSeries(heatmap, categoryLabel, occupation);
    const latest = series[series.length - 1];
    if (latest && latest.posting_index > bestIndex) {
      bestIndex = latest.posting_index;
      best = occupation;
    }
  }
  return best;
}

export function categoryDisplayTitle(categoryLabel: string): string {
  return categoryLabel.replace(/\b\w/g, (c) => c.toUpperCase());
}

export { formatMonthLabel };
