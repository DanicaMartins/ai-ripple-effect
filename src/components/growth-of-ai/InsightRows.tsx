"use client";

import { useState } from "react";
import type { GrowthInsights } from "@/lib/data/modelFamilies";

export type InsightMode = "all" | "surge" | "power";

type InsightRowsProps = {
  activeMode: InsightMode;
  insights: GrowthInsights;
  onSelectMode: (mode: InsightMode) => void;
  layout?: "vertical" | "horizontal";
};

const modes: InsightMode[] = ["all", "surge", "power"];

export function InsightRows({
  activeMode,
  insights,
  onSelectMode,
  layout = "vertical",
}: InsightRowsProps) {
  const [expandedSource, setExpandedSource] = useState<InsightMode | null>(null);
  const isHorizontal = layout === "horizontal";

  const renderRow = (mode: InsightMode) => {
    const source = insights.insightSources[mode];
    const isActive = activeMode === mode;
    const showSource = expandedSource === mode;

    return (
      <div
        className={`px-0 py-4 transition-colors ${
          isActive ? "bg-surface-muted" : "hover:bg-surface-muted/50"
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectMode(mode)}
          className="w-full text-left"
        >
          <span className="text-2xl font-semibold leading-none tracking-tight text-text-primary tabular-nums">
            {source.value}
          </span>
          <p className="mt-2 text-sm font-medium text-text-primary">
            {mode === "all"
              ? "Total releases"
              : mode === "surge"
                ? "Release surge"
                : "Top capability tier"}
          </p>
          <p className="mt-1 text-sm leading-snug text-text-secondary">
            {source.explanation}
          </p>
        </button>
        <button
          type="button"
          className="mt-1 text-xs text-text-muted underline-offset-2 hover:text-text-secondary hover:underline"
          onClick={() => setExpandedSource(showSource ? null : mode)}
        >
          {showSource ? "Hide source" : "Source"}
        </button>
        {showSource ? (
          <p className="mt-1 text-xs leading-snug text-text-muted">
            {source.calculation}
          </p>
        ) : null}
      </div>
    );
  };

  if (isHorizontal) {
    return (
      <ul className="grid gap-4 md:grid-cols-3">
        {modes.map((mode) => (
          <li key={mode} className="rounded-lg border border-border">
            {renderRow(mode)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="border-t border-border">
      {modes.map((mode) => (
        <li key={mode} className="border-b border-border">
          {renderRow(mode)}
        </li>
      ))}
    </ul>
  );
}
