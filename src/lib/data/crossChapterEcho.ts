import { JOB_CATEGORY_LABELS } from "@/lib/data/jobCategories";
import { AI_ACCELERATION_MONTH, BASELINE_MONTH } from "@/lib/data/jobInsights";
import type { JobTrendRow } from "@/lib/data/loadJobPostings";

function valueAtMonth(series: JobTrendRow[], month: string): number | null {
  const row = series.find((r) => r.month === month);
  return row ? row.posting_index : null;
}

function percentChange(from: number, to: number): number {
  if (from === 0) return 0;
  return ((to - from) / from) * 100;
}

/** Knowledge work posting index change vs baseline for a given month, if data exists. */
export function jobPostingEchoForMonth(
  trends: JobTrendRow[],
  month: string,
): string | null {
  const label = JOB_CATEGORY_LABELS.knowledge;
  const series = trends
    .filter((r) => r.category === label)
    .sort((a, b) => a.month.localeCompare(b.month));
  const atMonth = valueAtMonth(series, month);
  const baseline = valueAtMonth(series, BASELINE_MONTH);
  if (atMonth == null || baseline == null) return null;
  const vsBase = percentChange(baseline, atMonth);
  const sign = vsBase > 0 ? "+" : "";
  return `Same period: Knowledge work postings index ${sign}${vsBase.toFixed(0)}% vs Mar 2020.`;
}

export function jobPostingEchoForAiEra(trends: JobTrendRow[]): string | null {
  return jobPostingEchoForMonth(trends, AI_ACCELERATION_MONTH);
}
