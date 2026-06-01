"use client";

import { useEffect, useMemo } from "react";
import { JobMarketChart } from "@/components/job-market/JobMarketChart";
import { JobNarrativePanel } from "@/components/job-market/JobNarrativePanel";
import { CategoryChips } from "@/components/job-market/CategoryChips";
import { SectionSplitLayout } from "@/components/story/SectionSplitLayout";
import {
  OccupationDrillDownSection,
  type DrillDownSelection,
} from "@/components/job-market/drill-down/OccupationDrillDownSection";
import { useStoryExploration } from "@/context/StoryExplorationContext";
import { JOB_CATEGORY_LABELS } from "@/lib/data/jobCategories";
import type { JobInsightCard } from "@/lib/data/jobInsights";
import { defaultOccupationForCategory } from "@/lib/data/occupationDetail";
import type { ModelReleaseDatum } from "@/lib/data";
import { getMajorModelReleases } from "@/lib/data/jobInsights";

type JobMarketSectionProps = {
  models: ModelReleaseDatum[];
};

export function JobMarketSection({ models }: JobMarketSectionProps) {
  const ctx = useStoryExploration();

  const majorModels = useMemo(
    () => getMajorModelReleases(models),
    [models],
  );

  useEffect(() => {
    if (!ctx.jobDrillDown && ctx.jobCategory !== "all") {
      const label = JOB_CATEGORY_LABELS[ctx.jobCategory];
      const occupation = defaultOccupationForCategory(
        ctx.jobData.heatmap,
        label,
      );
      if (occupation) {
        ctx.setJobDrillDown({ categoryId: ctx.jobCategory, occupation });
      }
    }
  }, [ctx.jobCategory, ctx.jobData.heatmap, ctx.jobDrillDown, ctx.setJobDrillDown]);

  const handleSelectInsight = (card: JobInsightCard) => {
    ctx.setJobActiveInsightId(card.id);
    ctx.setJobHighlight(card.highlight);
  };

  const handleCategoryChange = (id: typeof ctx.jobCategory) => {
    ctx.setJobCategory(id);
    ctx.setJobActiveInsightId(null);
    ctx.setJobHighlight(null);
    if (id !== "all") {
      const label = JOB_CATEGORY_LABELS[id];
      const occ = defaultOccupationForCategory(ctx.jobData.heatmap, label);
      if (occ) ctx.setJobDrillDown({ categoryId: id, occupation: occ });
    } else {
      ctx.setJobDrillDown(null);
    }
  };

  return (
    <div id="job-market" className="story-stack-cover bg-background">
      <section
        className="py-12 md:py-16"
        aria-label="The trend of job postings"
      >
        <SectionSplitLayout
          narrative={
            <div className="space-y-6">
              <JobNarrativePanel
                category={ctx.jobCategory}
                insights={ctx.jobInsights}
                trends={ctx.jobData.trends}
                activeInsightId={ctx.jobActiveInsightId}
                onSelectInsight={handleSelectInsight}
              />
              <CategoryChips
                active={ctx.jobCategory}
                onChange={handleCategoryChange}
              />
            </div>
          }
          chart={
            <JobMarketChart
              trends={ctx.jobData.trends}
              heatmap={ctx.jobData.heatmap}
              category={ctx.jobCategory}
              highlight={ctx.jobHighlight}
              brushRange={ctx.brushRange}
              scrubMonth={ctx.scrubMonth}
              models={majorModels}
              drillDown={ctx.jobDrillDown}
              onBrushChange={ctx.setBrushRange}
              onScrubMonth={ctx.setScrubMonth}
              onOccupationSelect={(payload) => {
                ctx.setJobCategory(payload.categoryId);
                ctx.setJobDrillDown(payload);
              }}
            />
          }
        />
      </section>

      <OccupationDrillDownSection
        jobData={ctx.jobData}
        occupationMetadata={ctx.occupationMetadata}
        selection={ctx.jobDrillDown}
        onSelectOccupation={(occupation) => {
          if (!ctx.jobDrillDown) return;
          const next: DrillDownSelection = {
            ...ctx.jobDrillDown,
            occupation,
          };
          ctx.setJobDrillDown(next);
        }}
        models={majorModels}
      />
    </div>
  );
}
