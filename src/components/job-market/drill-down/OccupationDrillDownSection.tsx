"use client";

import { useMemo } from "react";
import type { ModelReleaseDatum } from "@/lib/data";
import {
  JOB_CATEGORY_LABELS,
  type JobCategoryId,
} from "@/lib/data/jobCategories";
import {
  buildOccupationDetailMetrics,
  categoryDisplayTitle,
  getOccupationSeries,
  listOccupationsForCategory,
} from "@/lib/data/occupationDetail";
import type { OccupationMetadataMap } from "@/lib/data/loadOccupationMetadata";
import type { SerializedJobPostingData } from "@/lib/data/loadJobPostings";
import { OccupationDetailCard } from "@/components/job-market/drill-down/OccupationDetailCard";
import { OccupationList } from "@/components/job-market/drill-down/OccupationList";
import { OccupationTrendChart } from "@/components/job-market/drill-down/OccupationTrendChart";

export type DrillDownSelection = {
  categoryId: Exclude<JobCategoryId, "all">;
  occupation: string;
};

type OccupationDrillDownSectionProps = {
  jobData: SerializedJobPostingData;
  occupationMetadata: OccupationMetadataMap;
  selection: DrillDownSelection | null;
  onSelectOccupation: (occupation: string) => void;
  models: ModelReleaseDatum[];
};

export function OccupationDrillDownSection({
  jobData,
  occupationMetadata,
  selection,
  onSelectOccupation,
  models,
}: OccupationDrillDownSectionProps) {
  const categoryLabel = selection
    ? JOB_CATEGORY_LABELS[selection.categoryId]
    : null;

  const occupations = useMemo(
    () =>
      categoryLabel
        ? listOccupationsForCategory(jobData.heatmap, categoryLabel)
        : [],
    [jobData.heatmap, categoryLabel],
  );

  const metrics = useMemo(() => {
    if (!selection || !categoryLabel) return null;
    const series = getOccupationSeries(
      jobData.heatmap,
      categoryLabel,
      selection.occupation,
    );
    return buildOccupationDetailMetrics(
      series,
      selection.occupation,
      categoryLabel,
    );
  }, [selection, categoryLabel, jobData.heatmap]);

  const metadata = selection
    ? occupationMetadata[selection.occupation] ?? null
    : null;

  return (
    <section
      id="job-occupation-detail"
      className="border-t border-border bg-white py-16 md:py-20"
      aria-label="Occupation detail"
    >
      {!selection || !metrics ? (
        <div className="section-shell max-w-2xl py-12 text-center">
          <p className="font-serif text-xl text-text-primary">
            Inside the category
          </p>
          <p className="mt-3 text-sm text-text-secondary">
            Select an occupation from the overview heatmap to explore details,
            or choose a category other than All first.
          </p>
        </div>
      ) : (
        <>
          <header className="section-shell mb-10 max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
              Inside {categoryDisplayTitle(categoryLabel!)}
            </p>
            <h2 className="chapter-title mt-2 text-[clamp(1.75rem,3vw,2.25rem)]">
              {categoryDisplayTitle(categoryLabel!)}
            </h2>
            <p className="mt-2 text-sm text-text-secondary">
              Explore category trends and drill into a specific occupation.
            </p>
          </header>

          <div className="section-shell grid gap-8 lg:grid-cols-12 lg:gap-6">
            <div className="lg:sticky lg:top-[calc(var(--nav-height)+1rem)] lg:col-span-3 lg:self-start">
              <OccupationList
                occupations={occupations}
                selected={selection.occupation}
                onSelect={onSelectOccupation}
              />
            </div>

            <div className="lg:col-span-6">
              <OccupationTrendChart metrics={metrics} models={models} />
            </div>

            <div className="lg:col-span-3">
              <OccupationDetailCard
                metrics={metrics}
                metadata={metadata}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
