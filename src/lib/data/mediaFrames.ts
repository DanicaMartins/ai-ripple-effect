export type MediaKeywordId =
  | "ai"
  | "chatgpt"
  | "jobs"
  | "layoffs"
  | "hiring"
  | "workers"
  | "skills"
  | "automation"
  | "productivity";

export type MediaFrameId =
  | "job_loss"
  | "hiring"
  | "skills"
  | "productivity"
  | "policy"
  | "ai_industry"
  | "future_work"
  | "other";

export type MediaPeriodId = "all" | "2020-2022" | "2023-2024" | "2025-2026";

export const MEDIA_KEYWORD_CHIPS: {
  id: MediaKeywordId;
  label: string;
  color: string;
}[] = [
  { id: "ai", label: "AI", color: "#3a5c76" },
  { id: "chatgpt", label: "ChatGPT", color: "#6b6b6b" },
  { id: "jobs", label: "jobs", color: "#4a7c59" },
  { id: "layoffs", label: "layoffs", color: "#9b5a6b" },
  { id: "hiring", label: "hiring", color: "#6b5a8e" },
  { id: "workers", label: "workers", color: "#84583a" },
  { id: "skills", label: "skills / reskilling", color: "#7a7344" },
  { id: "automation", label: "automation", color: "#5a6b7a" },
  { id: "productivity", label: "productivity", color: "#4a6b6b" },
];

export const MEDIA_FRAME_ORDER: MediaFrameId[] = [
  "job_loss",
  "hiring",
  "skills",
  "productivity",
  "policy",
  "ai_industry",
  "future_work",
  "other",
];

export const MEDIA_FRAME_COLORS: Record<MediaFrameId, string> = {
  job_loss: "#9b5a6b",
  hiring: "#6b5a8e",
  skills: "#7a7344",
  productivity: "#4a6b6b",
  policy: "#5a5a6b",
  ai_industry: "#3a5c76",
  future_work: "#84583a",
  other: "#a8a8a8",
};

export const MEDIA_FRAME_LABELS: Record<MediaFrameId, string> = {
  job_loss: "Job loss",
  hiring: "Hiring",
  skills: "Skills",
  productivity: "Productivity",
  policy: "Policy",
  ai_industry: "AI industry",
  future_work: "Future of work",
  other: "Other",
};

export const MEDIA_PERIOD_OPTIONS: { id: MediaPeriodId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "2020-2022", label: "2020–2022" },
  { id: "2023-2024", label: "2023–2024" },
  { id: "2025-2026", label: "2025–2026" },
];

export const MAX_ACTIVE_KEYWORDS = 3;

export function periodForYear(year: number): MediaPeriodId {
  if (year >= 2025) return "2025-2026";
  if (year >= 2023) return "2023-2024";
  if (year >= 2020) return "2020-2022";
  return "2020-2022";
}

export function formatMonthLabel(month: string): string {
  const [y, mo] = month.split("-");
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${names[Number(mo) - 1]} ${y}`;
}
