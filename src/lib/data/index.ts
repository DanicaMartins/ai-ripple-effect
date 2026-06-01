/**
 * Data loading utilities for editorial datasets.
 * Place JSON/CSV files in public/data/ and load them from here.
 */
import { csvParse } from "d3";

export type DatasetMeta = {
  id: string;
  name: string;
  description: string;
  source?: string;
  updatedAt?: string;
};

export const datasets: DatasetMeta[] = [
  {
    id: "model-releases",
    name: "Model Releases",
    description: "Major AI model releases and capability milestones, 2020–2026",
  },
  {
    id: "labor-trends",
    name: "Labor Market Trends",
    description: "Job posting and hiring signal data correlated with AI waves",
  },
  {
    id: "media-narratives",
    name: "Media Narratives",
    description: "Press coverage patterns and sentiment around AI and work",
  },
];

export async function loadPublicDataset<T>(filename: string): Promise<T> {
  const response = await fetch(`/data/${filename}`);

  if (!response.ok) {
    throw new Error(`Failed to load dataset: ${filename}`);
  }

  return response.json() as Promise<T>;
}

export type ModelReleaseDatum = {
  model_name: string;
  organization: string;
  release_date: Date;
  release_year: number;
  capability_score: number;
  capability_rank: number;
  tasks: string[];
  frontier_model: boolean;
};

function parseTasks(rawTasks: string): string[] {
  if (!rawTasks) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawTasks);
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch {
    return rawTasks
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
}

type ModelReleaseCsvRow = {
  model_name?: string;
  organization?: string;
  release_date?: string;
  release_year?: string;
  capability_score?: string;
  capability_rank?: string;
  tasks?: string;
  frontier_model?: string;
};

export function parseModelReleaseRows(
  rows: ModelReleaseCsvRow[],
): ModelReleaseDatum[] {
  return rows
    .map((row) => {
      const releaseDate = new Date(row.release_date ?? "");
      const capabilityScore = Number(row.capability_score);
      const capabilityRank = Number(row.capability_rank);
      const releaseYear = Number(row.release_year);

      if (
        !row.model_name ||
        !row.organization ||
        Number.isNaN(releaseDate.getTime()) ||
        Number.isNaN(capabilityScore) ||
        Number.isNaN(capabilityRank) ||
        Number.isNaN(releaseYear)
      ) {
        return null;
      }

      return {
        model_name: row.model_name,
        organization: row.organization,
        release_date: releaseDate,
        release_year: releaseYear,
        capability_score: capabilityScore,
        capability_rank: capabilityRank,
        tasks: parseTasks(row.tasks ?? ""),
        frontier_model: Number(row.frontier_model) === 1,
      } satisfies ModelReleaseDatum;
    })
    .filter((entry): entry is ModelReleaseDatum => entry !== null)
    .sort(
      (left, right) =>
        left.release_date.getTime() - right.release_date.getTime(),
    );
}

export async function loadModelReleaseDataset(
  filename = "model_release_visualization.csv",
): Promise<ModelReleaseDatum[]> {
  const response = await fetch(`/data/${filename}`);

  if (!response.ok) {
    throw new Error(`Failed to load dataset: ${filename}`);
  }

  const csvText = await response.text();
  return parseModelReleaseRows(csvParse(csvText));
}
