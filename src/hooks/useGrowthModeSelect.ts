import type { InsightMode } from "@/components/growth-of-ai/InsightRows";
import type { useStoryExploration } from "@/context/StoryExplorationContext";
import type { GrowthInsights } from "@/lib/data/modelFamilies";

export function handleGrowthModeSelect(
  mode: InsightMode,
  ctx: ReturnType<typeof useStoryExploration>,
  growthInsights: GrowthInsights,
) {
  ctx.onModeChange(mode);
  if (mode === "all" || mode === "power") {
    ctx.growthChartRef.current?.resetTimeline();
  } else if (mode === "surge") {
    ctx.growthChartRef.current?.focusSurge(
      growthInsights.surgeStart,
      growthInsights.surgeEnd,
    );
  }
}
