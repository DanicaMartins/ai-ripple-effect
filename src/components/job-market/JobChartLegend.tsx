"use client";

import {
  JOB_CATEGORY_COLORS,
  type JobCategoryId,
} from "@/lib/data/jobCategories";

type JobChartLegendProps = {
  category: JobCategoryId;
};

export function JobChartLegend({ category }: JobChartLegendProps) {
  const colors =
    category === "all"
      ? { light: "#e8eaed", dark: "#6b7280" }
      : JOB_CATEGORY_COLORS[category];

  return (
    <div className="mt-2 flex items-center justify-end gap-2 text-[10px] text-text-muted">
      <span>Fewer job postings</span>
      <div
        className="h-2 w-24 rounded-full"
        style={{
          background: `linear-gradient(to right, ${colors.light}, ${colors.dark})`,
        }}
      />
      <span>More job postings</span>
    </div>
  );
}
