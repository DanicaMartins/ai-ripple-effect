"use client";

import Link from "next/link";
import type { MediaInsightCard } from "@/lib/data/mediaInsights";
import { MediaInsightCards } from "./MediaInsightCards";
import type { MediaFrameId } from "@/lib/data/mediaFrames";
import { MEDIA_FRAME_COLORS } from "@/lib/data/mediaFrames";

type MediaFramingPanelProps = {
  cards: MediaInsightCard[];
  contextLine: string;
  selectedFrameId: MediaFrameId | null;
};

export function MediaFramingPanel({
  cards,
  contextLine,
  selectedFrameId,
}: MediaFramingPanelProps) {
  const accent = selectedFrameId
    ? MEDIA_FRAME_COLORS[selectedFrameId]
    : "#84583a";

  return (
    <aside className="flex flex-col">
      <header className="shrink-0 pb-5">
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-text-muted">
          02 · Narrative Framing
        </p>
        <h2 className="chapter-title mt-2">How the story was framed</h2>
        <p className="mt-2 text-sm leading-snug text-text-secondary">
          {contextLine}
        </p>
      </header>
      <MediaInsightCards cards={cards} accentColor={accent} />
      <Link
        href="#methodology"
        className="mt-6 text-xs text-text-muted underline-offset-2 hover:text-text-secondary hover:underline"
      >
        Methodology & definitions →
      </Link>
    </aside>
  );
}
