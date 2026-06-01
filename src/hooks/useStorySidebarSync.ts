"use client";

import { useEffect } from "react";
import { useStoryExploration } from "@/context/StoryExplorationContext";
import {
  buildMediaCoverageInsights,
  buildMediaFramingInsights,
} from "@/lib/data/mediaInsights";
import { insightsForCategory } from "@/lib/data/jobInsights";
import { jobPostingEchoForMonth } from "@/lib/data/crossChapterEcho";
import { formatMonthLabel } from "@/lib/viz/monthUtils";
import type { InsightMode } from "@/components/growth-of-ai/InsightRows";
import type { GrowthInsights } from "@/lib/data/modelFamilies";

export function useStorySidebarSync(growthInsights: GrowthInsights) {
  const ctx = useStoryExploration();
  const {
    activeChapter,
    selectedModel,
    compareModel,
    growthScrubSummary,
    jobCategory,
    jobDrillDown,
    scrubMonth,
    jobInsights,
    jobData,
    mediaSubChapter,
    mediaPeriod,
    mediaFrameId,
    mediaMonth,
    mediaKeywords,
    mediaData,
    setNowExploring,
    setSidebarInsights,
    setCrossChapterEcho,
  } = ctx;

  useEffect(() => {

    if (activeChapter === "models") {
      const cards = [
        {
          id: "releases",
          title: "Models in view",
          value: String(growthInsights.modelsInRange.length),
          explanation: "OpenAI & Anthropic releases, 2020–2026",
        },
        {
          id: "surge",
          title: "Surge window",
          value: `${growthInsights.surgeStart.getFullYear()}–${growthInsights.surgeEnd.getFullYear()}`,
          explanation: "Dense release cluster in this period",
        },
      ];
      if (selectedModel) {
        setNowExploring({
          title: selectedModel.model_name,
          subtitle: `${selectedModel.organization} · capability ${selectedModel.capability_score.toFixed(1)}`,
          footnote: growthScrubSummary ?? undefined,
        });
        if (compareModel) {
          const delta =
            compareModel.capability_score - selectedModel.capability_score;
          const days = Math.round(
            (compareModel.release_date.getTime() -
              selectedModel.release_date.getTime()) /
              (86400000),
          );
          setNowExploring({
            title: "Compare models",
            subtitle: `${selectedModel.model_name} vs ${compareModel.model_name}`,
            footnote: `Δ capability ${delta > 0 ? "+" : ""}${delta.toFixed(1)} · ${Math.abs(days)} days apart`,
          });
        }
      } else if (growthScrubSummary) {
        setNowExploring({
          title: "Month scrub",
          subtitle: growthScrubSummary,
        });
      } else {
        setNowExploring({
          title: "The Growth of AI",
          subtitle: "Click a model · Shift+click to compare · Scrub the timeline",
        });
      }
      setSidebarInsights(cards);
      return;
    }

    if (activeChapter === "job-market") {
      const catInsights = insightsForCategory(
        jobInsights,
        jobCategory,
        jobData.trends,
      );
      setSidebarInsights(
        catInsights.cards.slice(0, 4).map((c) => ({
          id: c.id,
          title: c.title,
          value: c.value,
          explanation: c.explanation,
        })),
      );
      if (jobDrillDown) {
        setNowExploring({
          title: jobDrillDown.occupation,
          subtitle: catInsights.categoryLabel,
          footnote: scrubMonth
            ? `Scrubbing ${formatMonthLabel(scrubMonth)}`
            : undefined,
        });
      } else {
        setNowExploring({
          title: "Job posting trends",
          subtitle: "Brush a range · Click heatmap cells · Pick an occupation",
        });
      }
      return;
    }

    if (activeChapter === "media-narratives") {
      const { monthly, articles, summary, frames } = mediaData;
      if (mediaSubChapter === "coverage") {
        const { cards, contextLine } = buildMediaCoverageInsights(
          summary,
          monthly,
          {
            month: mediaMonth,
            keywords: mediaKeywords,
            articles,
          },
        );
        setSidebarInsights(
          cards.map((c) => ({
            id: c.id,
            title: c.title,
            value: c.value,
            explanation: c.explanation,
          })),
        );
        const echo = mediaMonth
          ? jobPostingEchoForMonth(jobData.trends, mediaMonth)
          : null;
        setCrossChapterEcho(echo);
        setNowExploring({
          title: "Coverage timeline",
          subtitle: contextLine,
          footnote: echo ?? undefined,
        });
      } else {
        const { cards, contextLine } = buildMediaFramingInsights(
          summary,
          frames,
          mediaPeriod,
          mediaFrameId,
          summary.frame_descriptions,
        );
        setSidebarInsights(
          cards.map((c) => ({
            id: c.id,
            title: c.title,
            value: c.value,
            explanation: c.explanation,
          })),
        );
        setNowExploring({
          title: mediaFrameId
            ? frames.find(
                (f) =>
                  f.frame_id === mediaFrameId && f.period === mediaPeriod,
              )?.frame_label ?? "Frame selected"
            : "Narrative framing",
          subtitle: contextLine,
        });
      }
      return;
    }

    if (activeChapter === "methodology") {
      setSidebarInsights([]);
      setNowExploring({
        title: "Methodology",
        subtitle: "How metrics and frames are defined",
      });
    }
  }, [
    activeChapter,
    selectedModel,
    compareModel,
    growthScrubSummary,
    jobCategory,
    jobDrillDown,
    scrubMonth,
    jobInsights,
    jobData,
    mediaSubChapter,
    mediaPeriod,
    mediaFrameId,
    mediaMonth,
    mediaKeywords,
    mediaData,
    growthInsights,
    setNowExploring,
    setSidebarInsights,
    setCrossChapterEcho,
  ]);
}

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
