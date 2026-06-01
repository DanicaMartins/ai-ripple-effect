import { readFile } from "node:fs/promises";
import path from "node:path";
import { csvParse } from "d3";

export type JobTrendRow = {
  month: string;
  category: string;
  posting_index: number;
};

export type JobHeatmapRow = {
  month: string;
  category: string;
  occupation: string;
  posting_index: number;
};

export type JobPostingData = {
  trends: JobTrendRow[];
  heatmap: JobHeatmapRow[];
  months: string[];
};

function parseTrendRows(rows: Record<string, string>[]): JobTrendRow[] {
  return rows
    .map((row) => ({
      month: row.month,
      category: row.category,
      posting_index: Number(row.posting_index),
    }))
    .filter(
      (row) =>
        row.month &&
        row.category &&
        !Number.isNaN(row.posting_index),
    );
}

function parseHeatmapRows(rows: Record<string, string>[]): JobHeatmapRow[] {
  return rows
    .map((row) => ({
      month: row.month,
      category: row.category,
      occupation: row.occupation,
      posting_index: Number(row.posting_index),
    }))
    .filter(
      (row) =>
        row.month &&
        row.category &&
        row.occupation &&
        !Number.isNaN(row.posting_index),
    );
}

export async function loadJobPostings(): Promise<JobPostingData> {
  const processedDir = path.join(process.cwd(), "data", "processed");

  const [trendsText, heatmapText] = await Promise.all([
    readFile(path.join(processedDir, "job_posting_trends.csv"), "utf-8"),
    readFile(path.join(processedDir, "job_posting_heatmap.csv"), "utf-8"),
  ]);

  const trends = parseTrendRows(csvParse(trendsText));
  const heatmap = parseHeatmapRows(csvParse(heatmapText));
  const months = [...new Set(trends.map((r) => r.month))].sort();

  return { trends, heatmap, months };
}

/** Serializable shape for client props */
export type SerializedJobPostingData = {
  trends: JobTrendRow[];
  heatmap: JobHeatmapRow[];
  months: string[];
};

export function serializeJobPostings(
  data: JobPostingData,
): SerializedJobPostingData {
  return {
    trends: data.trends,
    heatmap: data.heatmap,
    months: data.months,
  };
}
