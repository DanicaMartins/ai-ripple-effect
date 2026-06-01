"use client";

import type { ModelReleaseDatum } from "@/lib/data";

type ModelFavoriteSelectProps = {
  models: ModelReleaseDatum[];
  value: string;
  onChange: (model: ModelReleaseDatum) => void;
  emphasized?: boolean;
};

export function ModelFavoriteSelect({
  models,
  value,
  onChange,
  emphasized = false,
}: ModelFavoriteSelectProps) {
  const sorted = [...models].sort(
    (a, b) => a.release_date.getTime() - b.release_date.getTime(),
  );

  return (
    <div
      className={
        emphasized
          ? "rounded-xl border border-accent/30 bg-surface-muted/40 px-3 py-2"
          : ""
      }
    >
      <label
        htmlFor="favorite-model"
        className="text-sm font-medium text-text-primary"
      >
        Choose a model
      </label>
      <select
        id="favorite-model"
        className="mt-1.5 w-full min-w-[200px] rounded-lg border border-border bg-white px-3 py-2 text-sm text-text-primary outline-none focus:border-accent md:max-w-xs"
        value={value}
        onChange={(event) => {
          const model = sorted.find(
            (m) =>
              `${m.model_name}|${m.release_date.toISOString()}` ===
              event.target.value,
          );
          if (model) onChange(model);
        }}
      >
        <option value="">Choose a model…</option>
        {sorted.map((model) => {
          const key = `${model.model_name}|${model.release_date.toISOString()}`;
          return (
            <option key={key} value={key}>
              {model.model_name}
            </option>
          );
        })}
      </select>
    </div>
  );
}
