import type { MediaArticle } from "@/lib/data/loadMediaNarratives";
import {
  MEDIA_FRAME_ORDER,
  type MediaFrameId,
} from "@/lib/data/mediaFrames";

export type FrameMonthlyRow = {
  month: string;
  total: number;
  byFrame: Record<MediaFrameId, number>;
};

export function buildFrameMonthlyFromArticles(
  articles: MediaArticle[],
): FrameMonthlyRow[] {
  const buckets = new Map<string, FrameMonthlyRow>();

  for (const article of articles) {
    if (!article.month) continue;
    if (!buckets.has(article.month)) {
      const byFrame = Object.fromEntries(
        MEDIA_FRAME_ORDER.map((id) => [id, 0]),
      ) as Record<MediaFrameId, number>;
      buckets.set(article.month, { month: article.month, total: 0, byFrame });
    }
    const row = buckets.get(article.month)!;
    row.total += 1;
    row.byFrame[article.frame_id] = (row.byFrame[article.frame_id] ?? 0) + 1;
  }

  return [...buckets.values()].sort((a, b) => a.month.localeCompare(b.month));
}
