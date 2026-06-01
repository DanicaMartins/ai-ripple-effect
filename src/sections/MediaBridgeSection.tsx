"use client";

import { useRef } from "react";
import { AiPromptCard } from "@/components/AiPromptCard";
import { useBridgeScrollProgress } from "@/hooks/useBridgeScrollProgress";

const BRIDGE_SCROLL_VH = 100;

export function MediaBridgeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scroll = useBridgeScrollProgress(sectionRef);
  const showChat = scroll.chatOpacity > 0.08;

  return (
    <section
      ref={sectionRef}
      id="media-bridge"
      className="story-stack-layer relative z-20"
      style={{ height: `${BRIDGE_SCROLL_VH}vh` }}
      aria-label="Transition: media narratives"
    >
      <div className="sticky top-(--nav-height) flex h-[calc(100vh-var(--nav-height))] w-full items-center justify-center bg-transparent px-8">
        <div
          className="w-full max-w-[520px] transition-opacity duration-500"
          style={{ opacity: scroll.chatOpacity }}
        >
          <AiPromptCard
            variant="question"
            question="But what story were people being told?"
            animateQuestion={showChat}
          />
        </div>
      </div>
    </section>
  );
}
