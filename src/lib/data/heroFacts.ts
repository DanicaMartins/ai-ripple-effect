import type { ModelReleaseDatum } from "@/lib/data";
import type { GrowthInsights } from "@/lib/data/modelFamilies";

function countByOrg(models: ModelReleaseDatum[]) {
  let openai = 0;
  let anthropic = 0;
  for (const model of models) {
    if (model.organization.includes("Anthropic")) anthropic += 1;
    else openai += 1;
  }
  return { openai, anthropic };
}

function busiestReleaseYear(models: ModelReleaseDatum[]): number | null {
  const counts = new Map<number, number>();
  for (const model of models) {
    counts.set(model.release_year, (counts.get(model.release_year) ?? 0) + 1);
  }
  let bestYear: number | null = null;
  let bestCount = 0;
  for (const [year, count] of counts) {
    if (count > bestCount) {
      bestCount = count;
      bestYear = year;
    }
  }
  return bestYear;
}

export function buildHeroFacts(
  models: ModelReleaseDatum[],
  insights: GrowthInsights,
): string[] {
  const { openai, anthropic } = countByOrg(insights.modelsInRange);
  const busiestYear = busiestReleaseYear(insights.modelsInRange);
  const top = insights.topFive[0];
  const frontierCount = insights.modelsInRange.filter((m) => m.frontier_model).length;
  const avgCapability =
    insights.modelsInRange.length > 0
      ? Math.round(
          insights.modelsInRange.reduce((sum, m) => sum + m.capability_score, 0) /
            insights.modelsInRange.length,
        )
      : 0;

  const facts: string[] = [
    `${insights.totalInRange} model releases tracked across OpenAI and Anthropic from 2020–2026.`,
    `${insights.surgePercent}% of releases landed in the densest window: ${insights.surgeRangeLabel}.`,
    `OpenAI shipped ${openai} models in this period; Anthropic shipped ${anthropic}.`,
  ];

  if (top) {
    facts.push(
      `Highest capability index in the dataset: ${top.model_name} at ${top.capability_score.toFixed(0)}.`,
    );
  }

  if (busiestYear) {
    facts.push(`${busiestYear} was the busiest release year in the timeline.`);
  }

  facts.push(
    `${frontierCount} releases are flagged as frontier models in this index.`,
    `Average capability score across all releases: ${avgCapability}.`,
    `Capability scores rose steadily — explore the timeline below.`,
  );

  return facts;
}
