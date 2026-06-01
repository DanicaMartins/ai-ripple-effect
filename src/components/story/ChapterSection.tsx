"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  useStoryExploration,
  type StoryChapterId,
} from "@/context/StoryExplorationContext";

type ChapterSectionProps = {
  chapterId: StoryChapterId;
  children: ReactNode;
  className?: string;
};

export function ChapterSection({
  chapterId,
  children,
  className = "",
}: ChapterSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { registerChapterRef } = useStoryExploration();

  useEffect(() => {
    registerChapterRef(chapterId, ref.current);
    return () => registerChapterRef(chapterId, null);
  }, [chapterId, registerChapterRef]);

  return (
    <div
      ref={ref}
      data-chapter-id={chapterId}
      className={className}
    >
      {children}
    </div>
  );
}
