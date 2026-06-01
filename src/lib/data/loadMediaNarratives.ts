import { readFile } from "node:fs/promises";
import path from "node:path";
import { csvParse } from "d3";
import type { MediaFrameId, MediaKeywordId, MediaPeriodId } from "./mediaFrames";

export type MediaMonthlyRow = {
  month: string;
  total: number;
  keywords: Record<MediaKeywordId, number>;
};

export type MediaFrameRow = {
  frame_id: MediaFrameId;
  frame_label: string;
  period: MediaPeriodId;
  count: number;
  share: number;
  peak_month: string;
};

export type MediaLanguagePairRow = {
  frame_id: MediaFrameId;
  ai_term: string;
  work_term: string;
  count: number;
  share_of_frame: number;
};

export type MediaArticle = {
  article_id: string;
  title: string;
  url: string;
  publication_date: string;
  month: string;
  year: number;
  source_name: string;
  source_domain: string;
  relevance_label: string;
  relevance_score: number;
  frame_id: MediaFrameId;
  frame_label: string;
  ai_terms: string[];
  work_terms: string[];
  matched_keywords: MediaKeywordId[];
};

export type MediaSummary = {
  total_articles: number;
  date_range: { start: string; end: string };
  peak_month: string;
  peak_month_count: number;
  pre_2023_count: number;
  post_2022_count: number;
  post_2022_lift_ratio: number | null;
  top_keyword: {
    id: string;
    label: string;
    count: number;
    share: number;
  };
  top_source: { domain: string; count: number };
  dominant_frame: {
    frame_id: string;
    frame_label: string;
    count: number;
    share: number;
  };
  months: string[];
  frame_descriptions: Record<string, string>;
};

export type MediaNarrativeData = {
  monthly: MediaMonthlyRow[];
  frames: MediaFrameRow[];
  languagePairs: MediaLanguagePairRow[];
  articles: MediaArticle[];
  summary: MediaSummary;
};

const KEYWORD_COLUMNS: MediaKeywordId[] = [
  "ai",
  "chatgpt",
  "jobs",
  "layoffs",
  "hiring",
  "workers",
  "skills",
  "automation",
  "productivity",
];

function parseMonthlyRows(rows: Record<string, string>[]): MediaMonthlyRow[] {
  return rows
    .map((row) => {
      const keywords = {} as Record<MediaKeywordId, number>;
      for (const id of KEYWORD_COLUMNS) {
        keywords[id] = Number(row[id]) || 0;
      }
      return {
        month: row.month,
        total: Number(row.total) || 0,
        keywords,
      };
    })
    .filter((row) => row.month)
    .sort((a, b) => a.month.localeCompare(b.month));
}

function parseFrameRows(rows: Record<string, string>[]): MediaFrameRow[] {
  return rows
    .map((row) => ({
      frame_id: row.frame_id as MediaFrameId,
      frame_label: row.frame_label,
      period: row.period as MediaPeriodId,
      count: Number(row.count) || 0,
      share: Number(row.share) || 0,
      peak_month: row.peak_month || "",
    }))
    .filter((row) => row.frame_id && row.period);
}

function parsePairRows(rows: Record<string, string>[]): MediaLanguagePairRow[] {
  return rows
    .map((row) => ({
      frame_id: row.frame_id as MediaFrameId,
      ai_term: row.ai_term,
      work_term: row.work_term,
      count: Number(row.count) || 0,
      share_of_frame: Number(row.share_of_frame) || 0,
    }))
    .filter((row) => row.frame_id && row.ai_term && row.work_term);
}

export async function loadMediaNarratives(): Promise<MediaNarrativeData> {
  const processedDir = path.join(process.cwd(), "data", "processed");

  const [monthlyText, framesText, pairsText, articlesText, summaryText] =
    await Promise.all([
      readFile(path.join(processedDir, "media_coverage_monthly.csv"), "utf-8"),
      readFile(path.join(processedDir, "media_frames.csv"), "utf-8"),
      readFile(path.join(processedDir, "media_language_pairs.csv"), "utf-8"),
      readFile(path.join(processedDir, "media_articles.json"), "utf-8"),
      readFile(path.join(processedDir, "media_summary.json"), "utf-8"),
    ]);

  return {
    monthly: parseMonthlyRows(csvParse(monthlyText)),
    frames: parseFrameRows(csvParse(framesText)),
    languagePairs: parsePairRows(csvParse(pairsText)),
    articles: JSON.parse(articlesText) as MediaArticle[],
    summary: JSON.parse(summaryText) as MediaSummary,
  };
}

export type SerializedMediaNarrativeData = MediaNarrativeData;

export function serializeMediaNarratives(
  data: MediaNarrativeData,
): SerializedMediaNarrativeData {
  return data;
}
