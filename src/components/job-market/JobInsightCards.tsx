"use client";

import { useState } from "react";
import type { JobCategoryInsights, JobInsightCard } from "@/lib/data/jobInsights";
import {
  JOB_CATEGORY_COLORS,
  type JobCategoryId,
} from "@/lib/data/jobCategories";

type JobInsightCardsProps = {
  category: JobCategoryId;
  insights: JobCategoryInsights;
  activeInsightId: string | null;
  onSelectInsight: (card: JobInsightCard) => void;
};

export function JobInsightCards({
  category,
  insights,
  activeInsightId,
  onSelectInsight,
}: JobInsightCardsProps) {
  const [expandedSource, setExpandedSource] = useState<string | null>(null);
  const themeColor =
    category === "all"
      ? "#4a4a4a"
      : JOB_CATEGORY_COLORS[category].line;

  return (
    <ul className="space-y-0 border-t border-border">
      {insights.cards.map((card) => {
        const isActive = activeInsightId === card.id;
        const showSource = expandedSource === card.id;

        return (
          <li key={card.id} className="border-b border-border">
            <button
              type="button"
              onClick={() => onSelectInsight(card)}
              className="w-full px-0 py-4 text-left transition-colors"
              style={{
                backgroundColor: isActive ? `${themeColor}14` : undefined,
                borderLeft: isActive
                  ? `3px solid ${themeColor}`
                  : "3px solid transparent",
                paddingLeft: isActive ? "0.65rem" : undefined,
              }}
            >
              <span
                className="text-2xl font-semibold leading-none tracking-tight tabular-nums"
                style={{ color: isActive ? themeColor : undefined }}
              >
                {card.value}
              </span>
              <p className="mt-2 text-sm font-medium text-text-primary">
                {card.title}
              </p>
              <p className="mt-1 text-sm leading-snug text-text-secondary">
                {card.explanation}
              </p>
            </button>
            <button
              type="button"
              className="pb-3 text-xs text-text-muted underline-offset-2 hover:text-text-secondary hover:underline"
              style={{ paddingLeft: isActive ? "0.65rem" : undefined }}
              onClick={() => setExpandedSource(showSource ? null : card.id)}
            >
              {showSource ? "Hide source" : "Source"}
            </button>
            {showSource ? (
              <p
                className="pb-3 text-xs leading-snug text-text-muted"
                style={{ paddingLeft: isActive ? "0.65rem" : undefined }}
              >
                {card.calculation}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
