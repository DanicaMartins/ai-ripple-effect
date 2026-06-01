import type {
  MediaArticle,
  MediaFrameRow,
  MediaMonthlyRow,
  MediaSummary,
} from "./loadMediaNarratives";
import {
  formatMonthLabel,
  type MediaFrameId,
  type MediaKeywordId,
  type MediaPeriodId,
} from "./mediaFrames";

export type MediaEvidenceFilters = {
  month?: string | null;
  keywords?: MediaKeywordId[];
  frameId?: MediaFrameId | null;
  period?: MediaPeriodId;
  eventWindow?: { startMonth: string; endMonth: string } | null;
  languagePair?: { ai_term: string; work_term: string } | null;
};

export type MediaInsightCard = {
  id: string;
  title: string;
  value: string;
  explanation: string;
};

function formatPercent(share: number): string {
  return `${(share * 100).toFixed(1)}%`;
}

function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

export function filterArticles(
  articles: MediaArticle[],
  filters: MediaEvidenceFilters,
): MediaArticle[] {
  let result = articles;

  if (filters.period && filters.period !== "all") {
    const yearRange =
      filters.period === "2020-2022"
        ? [2020, 2022]
        : filters.period === "2023-2024"
          ? [2023, 2024]
          : [2025, 2026];
    result = result.filter(
      (a) => a.year >= yearRange[0] && a.year <= yearRange[1],
    );
  }

  if (filters.eventWindow) {
    const { startMonth, endMonth } = filters.eventWindow;
    result = result.filter(
      (a) => a.month >= startMonth && a.month <= endMonth,
    );
  } else if (filters.month) {
    result = result.filter((a) => a.month === filters.month);
  }

  if (filters.frameId) {
    result = result.filter((a) => a.frame_id === filters.frameId);
  }

  if (filters.keywords && filters.keywords.length > 0) {
    result = result.filter((a) =>
      filters.keywords!.every((kw) => a.matched_keywords.includes(kw)),
    );
  }

  if (filters.languagePair) {
    const { ai_term, work_term } = filters.languagePair;
    result = result.filter(
      (a) =>
        a.ai_terms.includes(ai_term) && a.work_terms.includes(work_term),
    );
  }

  return [...result].sort((a, b) => {
    if (b.relevance_score !== a.relevance_score) {
      return b.relevance_score - a.relevance_score;
    }
    return b.publication_date.localeCompare(a.publication_date);
  });
}

export function dominantFrameForMonth(
  monthly: MediaMonthlyRow[],
  month: string,
  articles: MediaArticle[],
): string | null {
  const monthArticles = articles.filter((a) => a.month === month);
  if (monthArticles.length === 0) return null;
  const counts = new Map<string, number>();
  for (const a of monthArticles) {
    counts.set(a.frame_label, (counts.get(a.frame_label) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function buildMediaCoverageInsights(
  summary: MediaSummary,
  monthly: MediaMonthlyRow[],
  selection: {
    month: string | null;
    keywords: MediaKeywordId[];
    articles: MediaArticle[];
  },
): { cards: MediaInsightCard[]; contextLine: string } {
  const cards: MediaInsightCard[] = [
    {
      id: "total",
      title: "Total retained headlines",
      value: formatCount(summary.total_articles),
      explanation: `${formatMonthLabel(summary.months[0] ?? "")} – ${formatMonthLabel(summary.months[summary.months.length - 1] ?? "")}`,
    },
    {
      id: "peak",
      title: "Peak coverage month",
      value: formatMonthLabel(summary.peak_month),
      explanation: `${formatCount(summary.peak_month_count)} articles in that month`,
    },
    {
      id: "lift",
      title: "Post-2022 coverage lift",
      value:
        summary.post_2022_lift_ratio != null
          ? `${summary.post_2022_lift_ratio.toFixed(1)}×`
          : "—",
      explanation: "Avg monthly articles after 2022 vs before 2023",
    },
    {
      id: "keyword",
      title: "Most-matched keyword",
      value: summary.top_keyword.label,
      explanation: `${formatCount(summary.top_keyword.count)} articles (${formatPercent(summary.top_keyword.share)})`,
    },
  ];

  let contextLine =
    "Media attention linking AI to jobs and work grew unevenly after major model releases.";

  if (selection.month) {
    const row = monthly.find((m) => m.month === selection.month);
    const count = row?.total ?? 0;
    const dom = dominantFrameForMonth(monthly, selection.month, selection.articles);
    contextLine = `${formatMonthLabel(selection.month)}: ${formatCount(count)} retained headlines${dom ? `; dominant frame: ${dom}` : ""}.`;
  } else if (selection.keywords.length > 0) {
    const filtered = filterArticles(selection.articles, {
      keywords: selection.keywords,
    });
    contextLine = `${formatCount(filtered.length)} articles match ${selection.keywords.length > 1 ? "all selected keywords" : "this keyword"}.`;
  }

  return { cards, contextLine };
}

export function buildMediaFramingInsights(
  summary: MediaSummary,
  frames: MediaFrameRow[],
  period: MediaPeriodId,
  selectedFrameId: MediaFrameId | null,
  frameDescriptions: Record<string, string>,
): { cards: MediaInsightCard[]; contextLine: string } {
  const periodFrames = frames.filter((f) => f.period === period);
  const sorted = [...periodFrames].sort((a, b) => b.count - a.count);
  const top = sorted[0];
  const rising = sorted.find(
    (f) => f.frame_id === "ai_industry" || f.frame_id === "skills",
  );

  const cards: MediaInsightCard[] = [
    {
      id: "dominant",
      title: "Dominant frame",
      value: top?.frame_label ?? "—",
      explanation: top
        ? `${formatPercent(top.share)} of corpus (${formatCount(top.count)} articles)`
        : "",
    },
    {
      id: "rising",
      title: "Notable narrative",
      value: rising?.frame_label ?? sorted[1]?.frame_label ?? "—",
      explanation: rising
        ? `${formatCount(rising.count)} articles in this period`
        : "",
    },
    {
      id: "people",
      title: "People-centered",
      value:
        periodFrames.find((f) => f.frame_id === "skills")?.frame_label ??
        "Skills / Reskilling",
      explanation: (() => {
        const skills = periodFrames.find((f) => f.frame_id === "skills");
        return skills
          ? `${formatPercent(skills.share)} of headlines in period`
          : "";
      })(),
    },
  ];

  let contextLine = `Across ${formatCount(summary.total_articles)} retained headlines, rule-based frames show which stories dominated AI + work coverage.`;

  if (selectedFrameId) {
    const frame = periodFrames.find((f) => f.frame_id === selectedFrameId);
    const desc = frameDescriptions[selectedFrameId] ?? "";
    if (frame) {
      contextLine = `${frame.frame_label}: ${formatPercent(frame.share)} of period (${formatCount(frame.count)} articles). ${desc}`;
    }
  }

  return { cards, contextLine };
}

export function eventWindowForId(
  eventId: string,
): { startMonth: string; endMonth: string; label: string } | null {
  switch (eventId) {
    case "chatgpt":
      return {
        startMonth: "2022-11",
        endMonth: "2023-02",
        label: "ChatGPT launch",
      };
    case "gpt4":
      return {
        startMonth: "2023-03",
        endMonth: "2023-06",
        label: "GPT-4 release",
      };
    case "frontier-race":
      return {
        startMonth: "2024-01",
        endMonth: "2024-09",
        label: "Frontier model race",
      };
    case "agentic-ai":
      return {
        startMonth: "2025-01",
        endMonth: "2025-06",
        label: "Agentic AI narrative",
      };
    default:
      return null;
  }
}
