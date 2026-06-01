import type { ModelReleaseDatum } from "@/lib/data/index";

export type SerializedModelRelease = {
  model_name: string;
  organization: string;
  release_date: string;
  release_year: number;
  capability_score: number;
  capability_rank: number;
  tasks: string[];
  frontier_model: boolean;
};

export function serializeModels(
  models: ModelReleaseDatum[],
): SerializedModelRelease[] {
  return models.map((model) => ({
    ...model,
    release_date: model.release_date.toISOString(),
  }));
}

export function hydrateModels(
  models: SerializedModelRelease[],
): ModelReleaseDatum[] {
  return models
    .map((model) => ({
      ...model,
      release_date: new Date(model.release_date),
    }))
    .sort(
      (left, right) =>
        left.release_date.getTime() - right.release_date.getTime(),
    );
}
