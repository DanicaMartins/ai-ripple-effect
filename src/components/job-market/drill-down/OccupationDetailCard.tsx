"use client";

import type { OccupationDetailMetrics } from "@/lib/data/occupationDetail";
import type { OccupationMetadata } from "@/lib/data/loadOccupationMetadata";

type OccupationDetailCardProps = {
  metrics: OccupationDetailMetrics;
  metadata: OccupationMetadata | null;
};

function formatDelta(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}`;
}

export function OccupationDetailCard({
  metrics,
  metadata,
}: OccupationDetailCardProps) {
  const changePositive = metrics.changeVsBaseline >= 0;

  return (
    <div className="rounded-xl border border-border bg-white p-6 md:p-8">
      <h3 className="font-serif text-[clamp(1.5rem,2.2vw,1.85rem)] leading-tight tracking-[-0.02em] text-text-primary">
        {metrics.occupation}
      </h3>

      <dl className="mt-8 space-y-6">
        <div>
          <dt className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            Typical job titles
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-text-secondary">
            {metadata?.typicalJobTitles ?? "Not available"}
          </dd>
        </div>

        <div className="border-t border-border pt-6">
          <dt className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            Current index
          </dt>
          <dd className="mt-2 font-serif text-4xl tabular-nums tracking-tight text-text-primary">
            {metrics.latestIndex.toFixed(1)}
          </dd>
          <dd
            className="mt-1 text-sm tabular-nums"
            style={{ color: changePositive ? "#3d6f52" : "#8f5a62" }}
          >
            {formatDelta(metrics.changeVsBaseline)} vs March 2020 baseline (
            {metrics.baselineIndex.toFixed(0)})
          </dd>
        </div>

        <div className="border-t border-border pt-6">
          <dt className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            Automation risk score
          </dt>
          <dd className="mt-1.5 text-sm text-text-muted">Not available</dd>
        </div>

        <div className="border-t border-border pt-6">
          <dt className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            Typical job zone
          </dt>
          <dd className="mt-1.5 text-sm text-text-muted">Not available</dd>
        </div>

        <div className="border-t border-border pt-6">
          <dt className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            Category
          </dt>
          <dd className="mt-1.5 text-sm text-text-secondary">
            {metrics.categoryLabel}
          </dd>
        </div>

        <div className="border-t border-border pt-6">
          <dt className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
            Key read
          </dt>
          <dd className="mt-2 text-sm leading-relaxed text-text-secondary">
            {metrics.keyRead}
          </dd>
        </div>
      </dl>
    </div>
  );
}
