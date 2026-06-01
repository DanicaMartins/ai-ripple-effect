"use client";

import { useEffect, useRef } from "react";
import { GrowthScrollHint } from "@/components/growth-of-ai/GrowthScrollHint";
import { GrowthNarrativePanel } from "@/components/growth-of-ai/GrowthNarrativePanel";
import { ModelReleaseTimelineChart } from "@/components/growth-of-ai/ModelReleaseTimelineChart";
import { useStoryExploration } from "@/context/StoryExplorationContext";
import { handleGrowthModeSelect } from "@/hooks/useGrowthModeSelect";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import type { GrowthInsights } from "@/lib/data/modelFamilies";

type GrowthOfAISectionProps = {
  insights: GrowthInsights;
  loading: boolean;
  error: string | null;
};

const SECTION_HEIGHT_VH = 200;

export function GrowthOfAISection({
  insights,
  loading,
  error,
}: GrowthOfAISectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scroll = useScrollProgress(sectionRef);
  const ctx = useStoryExploration();

  useEffect(() => {
    ctx.setGrowthProgress(scroll.progress);
  }, [scroll.progress, ctx]);

  const displayModels = insights.modelsInRange;

  return (
    <section
      ref={sectionRef}
      id="models"
      className="story-stack-layer relative z-10 bg-white"
      style={{ height: `${SECTION_HEIGHT_VH}vh` }}
      aria-label="The growth of AI models"
    >
      <div className="sticky top-(--nav-height) relative h-[calc(100vh-var(--nav-height))] w-full overflow-hidden bg-white">
        <GrowthScrollHint
          opacity={scroll.hintOpacity}
          variant={scroll.progress > 0.5 ? "scroll" : "explore"}
        />

        {loading ? (
          <div className="flex h-full items-center justify-center text-text-muted">
            Loading model timeline...
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center text-sm text-text-secondary">
            {error}
          </div>
        ) : (
          <div className="grid h-full min-h-0 grid-cols-1 gap-6 px-4 py-4 lg:grid-cols-[minmax(0,26%)_minmax(0,1fr)] lg:gap-8 lg:px-8">
            <GrowthNarrativePanel
              activeMode={ctx.activeMode}
              insights={insights}
              onSelectMode={(mode) =>
                handleGrowthModeSelect(mode, ctx, insights)
              }
              selectedModel={ctx.selectedModel}
            />
            <div className="min-h-0 min-w-0">
              <ModelReleaseTimelineChart
                ref={ctx.growthChartRef}
                models={displayModels}
                mode={ctx.activeMode}
                selectedModel={ctx.selectedModel}
                compareModel={ctx.compareModel}
                onSelectModel={(model, shiftKey) => {
                  if (shiftKey && ctx.selectedModel) {
                    ctx.setCompareModel(model);
                  } else {
                    ctx.onSelectModel(model);
                    ctx.setCompareModel(null);
                  }
                }}
                topModelKeys={insights.topFiveKeys}
                surgeStart={insights.surgeStart}
                surgeEnd={insights.surgeEnd}
                onScrubMonth={(month, summary) => {
                  ctx.setScrubMonth(month);
                  ctx.setGrowthScrubSummary(summary);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
