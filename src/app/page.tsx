import { Nav } from "@/components/Nav";
import { PixelRevealMask } from "@/components/PixelRevealMask";
import { StoryShell } from "@/sections/StoryShell";
import {
  loadProcessedModels,
  serializeModels,
} from "@/lib/data/loadProcessedModels";
import {
  loadJobPostings,
  serializeJobPostings,
} from "@/lib/data/loadJobPostings";
import {
  loadMediaNarratives,
  serializeMediaNarratives,
} from "@/lib/data/loadMediaNarratives";
import { loadOccupationMetadata } from "@/lib/data/loadOccupationMetadata";
import { buildJobMarketInsights } from "@/lib/data/jobInsights";

export default async function Home() {
  const [models, jobData, occupationMetadata, mediaData] = await Promise.all([
    loadProcessedModels(),
    loadJobPostings(),
    loadOccupationMetadata(),
    loadMediaNarratives(),
  ]);
  const initialModels = serializeModels(models);
  const initialJobData = serializeJobPostings(jobData);
  const jobInsights = buildJobMarketInsights(
    jobData.trends,
    jobData.heatmap,
  );

  return (
    <>
      <PixelRevealMask />
      <div className="relative z-10">
        <Nav />
        <main>
          <StoryShell
            initialModels={initialModels}
            initialJobData={initialJobData}
            occupationMetadata={occupationMetadata}
            jobInsights={jobInsights}
            mediaData={serializeMediaNarratives(mediaData)}
          />
        </main>
      </div>
    </>
  );
}
