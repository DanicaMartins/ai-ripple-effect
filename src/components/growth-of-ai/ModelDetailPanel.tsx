"use client";

import type { ModelReleaseDatum } from "@/lib/data";

type ModelDetailPanelProps = {
  model: ModelReleaseDatum | null;
};

export function ModelDetailPanel({ model }: ModelDetailPanelProps) {
  if (!model) {
    return (
      <aside className="flex min-h-[140px] items-center justify-center border border-border bg-white px-3 py-6">
        <p className="text-center font-serif text-base leading-snug text-text-secondary">
          Select a model to see details
        </p>
      </aside>
    );
  }

  const releaseDate = model.release_date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <aside className="border border-border bg-white p-4">
      <h3 className="font-serif text-xl leading-tight text-text-primary">
        {model.model_name}
      </h3>

      <p className="mt-1 text-sm text-text-secondary">{model.organization}</p>

      <dl className="mt-4 space-y-2 border-t border-border-subtle pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Release date</dt>
          <dd className="text-right text-text-primary">{releaseDate}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Capability score</dt>
          <dd className="text-right font-medium text-text-primary">
            {model.capability_score.toFixed(1)}
            <span className="block text-xs font-normal text-text-muted">
              Chart height (0–100 index)
            </span>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Capability rank</dt>
          <dd className="text-right font-medium text-text-primary">
            #{model.capability_rank}
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="text-xs tracking-[0.12em] text-text-muted uppercase">
          Tasks
        </p>
        <p className="mt-2 max-h-32 overflow-y-auto text-sm leading-relaxed text-text-secondary">
          {model.tasks.length ? model.tasks.join(", ") : "No tasks listed"}
        </p>
      </div>

      {model.frontier_model ? (
        <span className="mt-4 inline-flex rounded-full border border-accent px-3 py-1 text-xs tracking-[0.1em] text-accent uppercase">
          Frontier model
        </span>
      ) : (
        <p className="mt-4 text-xs text-text-muted">Not flagged as frontier</p>
      )}

      <a
        href="#media-narratives"
        className="mt-5 block text-center text-xs text-text-muted underline-offset-2 transition hover:text-text-secondary hover:underline"
      >
        Explore media narratives
      </a>
    </aside>
  );
}
