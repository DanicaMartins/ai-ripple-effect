import type { ModelReleaseDatum } from "@/lib/data";

const STORY_YEAR_MIN = 2020;
const STORY_YEAR_MAX = 2026;
const SURGE_WINDOW_DAYS = 120;
const TOP_POWER_COUNT = 5;

export type InsightSource = {
  value: string;
  explanation: string;
  calculation: string;
};

export type GrowthInsights = {
  modelsInRange: ModelReleaseDatum[];
  totalInRange: number;
  surgeCount: number;
  surgePercent: number;
  surgeStart: Date;
  surgeEnd: Date;
  surgeRangeLabel: string;
  topFive: ModelReleaseDatum[];
  topFiveNames: Set<string>;
  topFiveKeys: Set<string>;
  insightSources: {
    all: InsightSource;
    surge: InsightSource;
    power: InsightSource;
  };
};

export type FrontierPickerOption = {
  id: string;
  label: string;
  model: ModelReleaseDatum;
  familyPattern: RegExp;
};

const FAMILY_PICKER_DEFS: { id: string; label: string; pattern: RegExp }[] = [
  { id: "opus", label: "Claude Opus", pattern: /\bopus\b/i },
  { id: "sonnet", label: "Claude Sonnet", pattern: /\bsonnet\b/i },
  { id: "haiku", label: "Claude Haiku", pattern: /\bhaiku\b/i },
  { id: "gpt4o", label: "GPT-4o", pattern: /gpt-4o/i },
  { id: "gpt4", label: "GPT-4", pattern: /gpt-4(?!\.|o)/i },
  { id: "o-series", label: "OpenAI o-series", pattern: /\bo[134](?:-mini|-pro)?\b/i },
  { id: "gpt45", label: "GPT-4.5", pattern: /gpt-4\.5/i },
];

export function modelReleaseKey(model: ModelReleaseDatum): string {
  return `${model.model_name}-${model.release_date.toISOString()}`;
}

export function filterModelsInStoryRange(
  models: ModelReleaseDatum[],
): ModelReleaseDatum[] {
  return models.filter(
    (model) =>
      model.release_year >= STORY_YEAR_MIN &&
      model.release_year <= STORY_YEAR_MAX,
  );
}

function formatMonthRange(start: Date, end: Date): string {
  const fmt = new Intl.DateTimeFormat("en-US", { month: "long" });
  const startMonth = fmt.format(start);
  const endMonth = fmt.format(end);

  if (start.getFullYear() === end.getFullYear()) {
    if (startMonth === endMonth) {
      return `${startMonth} ${start.getFullYear()}`;
    }
    return `${startMonth}–${endMonth} ${start.getFullYear()}`;
  }

  return `${startMonth} ${start.getFullYear()}–${endMonth} ${end.getFullYear()}`;
}

function findLargestSurgeWindow(models: ModelReleaseDatum[]) {
  const windowMs = SURGE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  let bestCount = 0;
  let bestStart = models[0]?.release_date ?? new Date();
  let bestEnd = bestStart;
  let right = 0;

  for (let left = 0; left < models.length; left += 1) {
    const start = models[left].release_date.getTime();

    while (
      right < models.length &&
      models[right].release_date.getTime() - start <= windowMs
    ) {
      right += 1;
    }

    const count = right - left;
    if (count > bestCount) {
      bestCount = count;
      bestStart = models[left].release_date;
      bestEnd = models[right - 1]?.release_date ?? models[left].release_date;
    }
  }

  return { bestCount, bestStart, bestEnd };
}

export function getGrowthInsights(models: ModelReleaseDatum[]): GrowthInsights {
  const modelsInRange = filterModelsInStoryRange(models);
  const surge = findLargestSurgeWindow(modelsInRange);
  const topFive = modelsInRange
    .slice()
    .sort((left, right) => left.capability_rank - right.capability_rank)
    .slice(0, TOP_POWER_COUNT);

  const surgePercent =
    modelsInRange.length > 0
      ? Math.round((surge.bestCount / modelsInRange.length) * 100)
      : 0;

  return {
    modelsInRange,
    totalInRange: modelsInRange.length,
    surgeCount: surge.bestCount,
    surgePercent,
    surgeStart: surge.bestStart,
    surgeEnd: surge.bestEnd,
    surgeRangeLabel: formatMonthRange(surge.bestStart, surge.bestEnd),
    topFive,
    topFiveNames: new Set(topFive.map((model) => model.model_name)),
    topFiveKeys: new Set(topFive.map((model) => modelReleaseKey(model))),
    insightSources: {
      all: {
        value: String(modelsInRange.length),
        explanation: `Model releases between ${STORY_YEAR_MIN}–${STORY_YEAR_MAX}`,
        calculation: `count(models where release_year ∈ [${STORY_YEAR_MIN}, ${STORY_YEAR_MAX}])`,
      },
      surge: {
        value: `${surgePercent}%`,
        explanation: "Of releases occurred during the densest release window",
        calculation: `round(max ${SURGE_WINDOW_DAYS}-day window count ÷ total × 100); densest window: ${formatMonthRange(surge.bestStart, surge.bestEnd)}`,
      },
      power: {
        value: String(topFive.length),
        explanation: "Models occupy the top capability tier",
        calculation: `top ${TOP_POWER_COUNT} by capability_rank ascending (lower rank = higher capability)`,
      },
    },
  };
}

export function getModelFamilyKey(modelName: string): string {
  const normalized = modelName.toLowerCase();
  if (/\bopus\b/.test(normalized)) return "opus";
  if (/\bsonnet\b/.test(normalized)) return "sonnet";
  if (/\bhaiku\b/.test(normalized)) return "haiku";
  if (/gpt-4o/.test(normalized)) return "gpt4o";
  if (/gpt-4\.5/.test(normalized)) return "gpt45";
  if (/gpt-4/.test(normalized)) return "gpt4";
  if (/\bo[134]/.test(normalized)) return "o-series";
  return normalized.split(/[\s(]/)[0] ?? normalized;
}

export function getFrontierPickerOptions(
  models: ModelReleaseDatum[],
): FrontierPickerOption[] {
  const inRange = filterModelsInStoryRange(models);
  const insights = getGrowthInsights(models);
  const options: FrontierPickerOption[] = [];
  const seenIds = new Set<string>();

  for (const definition of FAMILY_PICKER_DEFS) {
    const matches = inRange.filter((model) =>
      definition.pattern.test(model.model_name),
    );
    if (!matches.length) continue;

    const latest = matches[matches.length - 1];
    options.push({
      id: definition.id,
      label: definition.label,
      model: latest,
      familyPattern: definition.pattern,
    });
    seenIds.add(definition.id);
  }

  for (const model of insights.topFive) {
    const id = `top-${model.model_name}`;
    if (options.some((option) => option.model.model_name === model.model_name)) {
      continue;
    }
    options.push({
      id,
      label: model.model_name,
      model,
      familyPattern: new RegExp(
        model.model_name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      ),
    });
  }

  return options.sort(
    (left, right) =>
      left.model.release_date.getTime() - right.model.release_date.getTime(),
  );
}

export function modelMatchesPicker(
  model: ModelReleaseDatum,
  option: FrontierPickerOption,
): boolean {
  return option.familyPattern.test(model.model_name);
}

export function isLatestOverall(
  model: ModelReleaseDatum,
  models: ModelReleaseDatum[],
): boolean {
  const latest = models[models.length - 1];
  return latest?.model_name === model.model_name;
}

export function isLatestInFamily(
  model: ModelReleaseDatum,
  models: ModelReleaseDatum[],
): boolean {
  const family = getModelFamilyKey(model.model_name);
  const familyModels = models.filter(
    (entry) => getModelFamilyKey(entry.model_name) === family,
  );
  const latest = familyModels[familyModels.length - 1];
  return latest?.model_name === model.model_name;
}

export function powerToOpacity(
  capabilityScore: number,
  deemphasized: boolean,
): number {
  if (deemphasized) return 0.18;
  return 0.35 + 0.65 * (capabilityScore / 100);
}
