"use client";

import { useMemo, useState } from "react";
import { StoryExplorationProvider } from "@/context/StoryExplorationContext";
import { HeroSection } from "@/sections/HeroSection";
import { GrowthOfAISection } from "@/sections/GrowthOfAISection";
import { JobBridgeSection } from "@/sections/JobBridgeSection";
import { JobMarketSection } from "@/sections/JobMarketSection";
import { MediaBridgeSection } from "@/sections/MediaBridgeSection";
import { MediaNarrativesSection } from "@/sections/MediaNarrativesSection";
import { MethodologySection } from "@/sections/MethodologySection";
import type { JobMarketInsights } from "@/lib/data/jobInsights";
import type { SerializedJobPostingData } from "@/lib/data/loadJobPostings";
import type { SerializedMediaNarrativeData } from "@/lib/data/loadMediaNarratives";
import type { OccupationMetadataMap } from "@/lib/data/loadOccupationMetadata";
import { buildHeroFacts } from "@/lib/data/heroFacts";
import { getGrowthInsights } from "@/lib/data/modelFamilies";
import {
  hydrateModels,
  type SerializedModelRelease,
} from "@/lib/data/serializedModels";
import type { ModelReleaseDatum } from "@/lib/data";
import type { InsightMode } from "@/components/growth-of-ai/InsightRows";

type StoryShellProps = {
  initialModels: SerializedModelRelease[];
  initialJobData: SerializedJobPostingData;
  occupationMetadata: OccupationMetadataMap;
  jobInsights: JobMarketInsights;
  mediaData: SerializedMediaNarrativeData;
};

export function StoryShell({
  initialModels,
  initialJobData,
  occupationMetadata,
  jobInsights,
  mediaData,
}: StoryShellProps) {
  const models = useMemo(
    () => hydrateModels(initialModels),
    [initialModels],
  );
  const insights = useMemo(() => getGrowthInsights(models), [models]);
  const heroFacts = useMemo(
    () => buildHeroFacts(models, insights),
    [models, insights],
  );

  const [activeMode, setActiveMode] = useState<InsightMode>("all");
  const [selectedModel, setSelectedModel] = useState<ModelReleaseDatum | null>(
    null,
  );

  return (
    <>
      <HeroSection facts={heroFacts} />
      <StoryExplorationProvider
        models={models}
        growthInsights={insights}
        jobData={initialJobData}
        jobInsights={jobInsights}
        occupationMetadata={occupationMetadata}
        mediaData={mediaData}
        activeMode={activeMode}
        onModeChange={setActiveMode}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
      >
        <GrowthOfAISection insights={insights} loading={false} error={null} />
        <JobBridgeSection />
        <JobMarketSection models={models} />
        <MediaBridgeSection />
        <MediaNarrativesSection />
        <MethodologySection />
      </StoryExplorationProvider>
    </>
  );
}
