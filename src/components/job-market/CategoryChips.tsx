"use client";

import {
  JOB_CATEGORY_COLORS,
  JOB_CATEGORY_IDS,
  JOB_CATEGORY_LABELS,
  type JobCategoryId,
} from "@/lib/data/jobCategories";

const CHIP_OPTIONS: { id: JobCategoryId; label: string }[] = [
  { id: "all", label: "All" },
  ...JOB_CATEGORY_IDS.map((id) => ({
    id,
    label: JOB_CATEGORY_LABELS[id],
  })),
];

type CategoryChipsProps = {
  active: JobCategoryId;
  onChange: (id: JobCategoryId) => void;
};

export function CategoryChips({ active, onChange }: CategoryChipsProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="tablist"
      aria-label="Job category filters"
    >
      {CHIP_OPTIONS.map((chip) => {
        const isActive = active === chip.id;
        const color =
          chip.id === "all"
            ? "#4a4a4a"
            : JOB_CATEGORY_COLORS[chip.id].line;

        return (
          <button
            key={chip.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(chip.id)}
            className="rounded-full border px-4 py-1.5 text-sm font-medium transition-colors"
            style={{
              borderColor: isActive ? color : "var(--border)",
              color: isActive ? color : "var(--text-secondary)",
              backgroundColor: isActive ? `${color}12` : "transparent",
            }}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
