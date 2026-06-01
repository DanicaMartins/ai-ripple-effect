"use client";

import { useEffect, useRef } from "react";
import {
  useStoryExploration,
  type StoryChapterId,
} from "@/context/StoryExplorationContext";
import type { MediaFrameId } from "@/lib/data/mediaFrames";

type Ctx = ReturnType<typeof useStoryExploration>;

const CHAPTER_IDS = new Set<StoryChapterId>([
  "models",
  "job-market",
  "media-narratives",
  "methodology",
]);

function isChapterId(v: string): v is StoryChapterId {
  return CHAPTER_IDS.has(v as StoryChapterId);
}

/** Light shareable URL state via history.replaceState (no Suspense). */
export function useStoryUrlState(ctx: Ctx) {
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current || typeof window === "undefined") return;
    hydrated.current = true;
    const params = new URLSearchParams(window.location.search);
    const chapter = params.get("chapter");
    if (chapter && isChapterId(chapter)) {
      requestAnimationFrame(() => ctx.scrollToChapter(chapter));
    }
    const month = params.get("month");
    if (month) {
      ctx.setMediaMonth(month);
      ctx.setScrubMonth(month);
    }
    const frame = params.get("frame");
    if (frame) ctx.setMediaFrameId(frame as MediaFrameId);
  }, [ctx]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (ctx.activeChapter !== "models") {
      params.set("chapter", ctx.activeChapter);
    }
    if (ctx.mediaMonth) params.set("month", ctx.mediaMonth);
    if (ctx.scrubMonth && !ctx.mediaMonth) params.set("month", ctx.scrubMonth);
    if (ctx.mediaFrameId) params.set("frame", ctx.mediaFrameId);
    const qs = params.toString();
    const next = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [
    ctx.activeChapter,
    ctx.mediaMonth,
    ctx.scrubMonth,
    ctx.mediaFrameId,
  ]);
}
