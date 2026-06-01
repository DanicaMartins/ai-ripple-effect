"use client";

import Link from "next/link";
import type { ModelReleaseDatum } from "@/lib/data";
import type { GrowthInsights } from "@/lib/data/modelFamilies";
import {
  InsightRows,
  type InsightMode,
} from "@/components/growth-of-ai/InsightRows";
import { ModelDetailPanel } from "@/components/growth-of-ai/ModelDetailPanel";

type GrowthNarrativePanelProps = {
  activeMode: InsightMode;
  insights: GrowthInsights;
  onSelectMode: (mode: InsightMode) => void;
  selectedModel: ModelReleaseDatum | null;
};

export function GrowthNarrativePanel({
  activeMode,
  insights,
  onSelectMode,
  selectedModel,
}: GrowthNarrativePanelProps) {
  return (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-border pb-5">
        <h2 className="chapter-title">
          The Growth of AI
        </h2>
        <p className="mt-2 text-xs leading-snug text-text-secondary">
          Release density and capability growth from 2020 to 2026 — a
          comparative timeline of OpenAI and Anthropic model launches.
        </p>
      </header>

      <div className="min-h-0 shrink-0 py-2">
        <InsightRows
          activeMode={activeMode}
          insights={insights}
          onSelectMode={onSelectMode}
          layout="vertical"
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-end border-t border-border pt-5">
        <div className="min-h-0 overflow-y-auto">
          <ModelDetailPanel model={selectedModel} />
        </div>
        <Link
          href="#methodology"
          className="mt-4 block shrink-0 text-xs text-text-muted underline-offset-2 hover:text-text-secondary hover:underline"
        >
          See here how power is calculated
        </Link>
      </div>
    </aside>
  );
}
