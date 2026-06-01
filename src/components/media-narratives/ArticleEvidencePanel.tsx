"use client";

import { useState } from "react";
import type { MediaArticle } from "@/lib/data/loadMediaNarratives";
import { ArticleEvidenceCard } from "./ArticleEvidenceCard";

type ArticleEvidencePanelProps = {
  articles: MediaArticle[];
  title?: string;
  limit?: number;
  emptyMessage?: string;
};

export function ArticleEvidencePanel({
  articles,
  title = "Recent headlines for this selection",
  limit = 5,
  emptyMessage = "No articles match the current filters.",
}: ArticleEvidencePanelProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? articles : articles.slice(0, limit);
  const hasMore = articles.length > limit;

  return (
    <div className="mt-8 border-t border-border pt-6">
      <h3 className="text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
        {title}
      </h3>
      {articles.length === 0 ? (
        <p className="mt-4 text-sm text-text-secondary">{emptyMessage}</p>
      ) : (
        <>
          <ul className="mt-4 space-y-3">
            {visible.map((article) => (
              <li key={article.article_id}>
                <ArticleEvidenceCard article={article} />
              </li>
            ))}
          </ul>
          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-4 text-xs font-medium text-text-secondary underline-offset-2 hover:text-text-primary hover:underline"
            >
              {expanded
                ? "Show fewer"
                : `View all ${articles.length.toLocaleString("en-US")} matching articles`}
            </button>
          )}
        </>
      )}
    </div>
  );
}
