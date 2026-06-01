export type JobCategoryId = "all" | "knowledge" | "care" | "tech";

export const JOB_CATEGORY_LABELS: Record<
  Exclude<JobCategoryId, "all">,
  string
> = {
  knowledge: "Knowledge work",
  care: "Care & service",
  tech: "Tech & Engineering",
};

export const JOB_CATEGORY_IDS: Exclude<JobCategoryId, "all">[] = [
  "knowledge",
  "care",
  "tech",
];

export const JOB_CATEGORY_COLORS: Record<
  Exclude<JobCategoryId, "all">,
  { line: string; light: string; mid: string; dark: string }
> = {
  knowledge: {
    line: "#b07a82",
    light: "#f5e8ea",
    mid: "#d4a8ae",
    dark: "#8f5a62",
  },
  care: {
    line: "#7a8f5c",
    light: "#eef2e8",
    mid: "#a8b88a",
    dark: "#5c6f42",
  },
  tech: {
    line: "#5a8f8a",
    light: "#e8f2f1",
    mid: "#8ab8b3",
    dark: "#3d6f6a",
  },
};

export const ALL_CATEGORY_LINE_COLORS: Record<
  Exclude<JobCategoryId, "all">,
  string
> = {
  knowledge: JOB_CATEGORY_COLORS.knowledge.line,
  care: JOB_CATEGORY_COLORS.care.line,
  tech: JOB_CATEGORY_COLORS.tech.line,
};

export function categoryIdFromLabel(
  label: string,
): Exclude<JobCategoryId, "all"> | null {
  const entry = JOB_CATEGORY_IDS.find(
    (id) => JOB_CATEGORY_LABELS[id] === label,
  );
  return entry ?? null;
}

export function labelFromCategoryId(
  id: Exclude<JobCategoryId, "all">,
): string {
  return JOB_CATEGORY_LABELS[id];
}
