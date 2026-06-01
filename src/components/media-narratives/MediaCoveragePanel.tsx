"use client";

import type { MediaInsightCard } from "@/lib/data/mediaInsights";
import { MediaInsightCards } from "./MediaInsightCards";

type MediaCoveragePanelProps = {
  cards: MediaInsightCard[];
  contextLine: string;
};

export function MediaCoveragePanel({
  cards,
  contextLine,
}: MediaCoveragePanelProps) {
  return (
    <aside className="flex flex-col">
      <header className="shrink-0 pb-5">
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-text-muted">
          01 · Coverage Timeline
        </p>
        <h2 className="chapter-title mt-2">When coverage accelerated</h2>
        <p className="mt-2 text-sm leading-snug text-text-secondary">
          {contextLine}
        </p>
      </header>
      <MediaInsightCards cards={cards} accentColor="#3a5c76" />
    </aside>
  );
}
