"use client";

import type { JobMarketInsights, JobInsightCard } from "@/lib/data/jobInsights";
import { insightsForCategory } from "@/lib/data/jobInsights";
import type { JobCategoryId } from "@/lib/data/jobCategories";
import type { JobTrendRow } from "@/lib/data/loadJobPostings";
import { JobInsightCards } from "@/components/job-market/JobInsightCards";

type JobNarrativePanelProps = {
  category: JobCategoryId;
  insights: JobMarketInsights;
  trends: JobTrendRow[];
  activeInsightId: string | null;
  onSelectInsight: (card: JobInsightCard) => void;
};

export function JobNarrativePanel({
  category,
  insights,
  trends,
  activeInsightId,
  onSelectInsight,
}: JobNarrativePanelProps) {
  const categoryInsights = insightsForCategory(insights, category, trends);

  return (
    <aside className="flex flex-col">
      <header className="shrink-0 pb-5">
        <h2 className="chapter-title">
          The Trend of Job Postings
        </h2>
        <p className="mt-2 text-sm leading-snug text-text-secondary">
          Monthly index for U.S. job sectors from 2020–2026.
        </p>
        <p className="mt-2 text-xs text-text-muted">
          How did job postings shift as AI capability accelerated?
        </p>
      </header>

      <JobInsightCards
        category={category}
        insights={categoryInsights}
        activeInsightId={activeInsightId}
        onSelectInsight={onSelectInsight}
      />

      <div className="mt-6 border-t border-border pt-5">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
          Interesting fact
        </p>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          {categoryInsights.interestingFact}
        </p>
      </div>
    </aside>
  );
}
