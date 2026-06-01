"use client";

import type { MediaArticle } from "@/lib/data/loadMediaNarratives";
import { MEDIA_FRAME_COLORS } from "@/lib/data/mediaFrames";
import type { MediaFrameId } from "@/lib/data/mediaFrames";

type ArticleEvidenceCardProps = {
  article: MediaArticle;
  onSelect?: () => void;
};

function formatDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ArticleEvidenceCard({
  article,
  onSelect,
}: ArticleEvidenceCardProps) {
  const frameColor =
    MEDIA_FRAME_COLORS[article.frame_id as MediaFrameId] ?? "#a8a8a8";
  const source = article.source_domain || article.source_name || "Unknown";
  const hasUrl = Boolean(article.url?.startsWith("http"));

  const inner = (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wide text-text-muted">
        <span>{source.replace(/^www\./, "")}</span>
        <span aria-hidden>·</span>
        <time dateTime={article.publication_date}>{formatDate(article.publication_date)}</time>
      </div>
      <p className="mt-2 font-serif text-[15px] leading-snug text-text-primary">
        {article.title}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span
          className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white"
          style={{ backgroundColor: frameColor }}
        >
          {article.frame_label}
        </span>
        {article.matched_keywords.slice(0, 3).map((kw) => (
          <span
            key={kw}
            className="rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-text-secondary"
          >
            {kw}
          </span>
        ))}
        {article.relevance_label && (
          <span className="rounded border border-border px-1.5 py-0.5 text-[10px] text-text-muted">
            {article.relevance_label.replace(/_/g, " ")}
          </span>
        )}
      </div>
    </>
  );

  if (hasUrl) {
    return (
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block rounded-lg border border-border bg-white p-4 transition-colors hover:border-[#d8d8d8] hover:shadow-sm"
        onClick={onSelect}
      >
        {inner}
      </a>
    );
  }

  return (
    <article className="rounded-lg border border-border bg-white p-4">
      {inner}
    </article>
  );
}
