"use client";

import { useEffect, useState } from "react";
import { useTypewriter } from "@/hooks/useTypewriter";

type AiPromptCardProps = {
  variant: "facts" | "question";
  facts?: string[];
  question?: string;
  /** When false, question text stays empty until enabled (scroll bridge) */
  animateQuestion?: boolean;
};

const TYPE_MS = 32;
const PAUSE_MS = 3200;
const DELETE_MS = 18;

function SparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l1.4 4.3H18l-3.6 2.6 1.4 4.3L12 10.6 8.2 13.2l1.4-4.3L6 6.3h4.6L12 2zm0 8.2l.9 2.8h2.9l-2.3 1.7.9 2.8L12 14.4l-2.4 1.8.9-2.8-2.3-1.7h2.9L12 10.2z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function FooterActions({ actionLabel }: { actionLabel: string }) {
  return (
    <div className="flex items-center justify-between border-t border-[#ececec] px-4 py-3">
      <div className="flex items-center gap-3">
        <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full text-[#8e8e8e]" tabIndex={-1} aria-hidden>
          <PlusIcon />
        </button>
        <span className="flex items-center gap-1.5 text-sm font-medium text-[#6B4CE6]">
          <SparkleIcon />
          {actionLabel}
        </span>
      </div>
      <div className="flex items-center gap-1 opacity-40" aria-hidden>
        <span className="h-9 w-9 rounded-full bg-[#f4f4f4]" />
        <span className="h-9 w-9 rounded-full bg-[#f4f4f4]" />
        <span className="h-9 w-9 rounded-full bg-[#0d0d0d]" />
      </div>
    </div>
  );
}

function TypewriterCursor() {
  return (
    <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-[#0d0d0d]" />
  );
}

export function AiPromptCard({
  variant,
  facts = [],
  question = "Did this affect the job market?",
  animateQuestion = true,
}: AiPromptCardProps) {
  const [factIndex, setFactIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const activeFacts = facts.length > 0 ? facts : ["Explore the data below."];

  const { displayed: questionDisplayed } = useTypewriter(question, {
    enabled: variant === "question" && animateQuestion,
  });

  useEffect(() => {
    if (variant !== "facts") return;
    const fullText = activeFacts[factIndex % activeFacts.length];
    if (!isDeleting && displayed === fullText) {
      const t = window.setTimeout(() => setIsDeleting(true), PAUSE_MS);
      return () => window.clearTimeout(t);
    }
    if (isDeleting && displayed === "") {
      setIsDeleting(false);
      setFactIndex((c) => (c + 1) % activeFacts.length);
      return;
    }
    const t = window.setTimeout(
      () => {
        if (isDeleting) setDisplayed(fullText.slice(0, displayed.length - 1));
        else setDisplayed(fullText.slice(0, displayed.length + 1));
      },
      isDeleting ? DELETE_MS : TYPE_MS,
    );
    return () => window.clearTimeout(t);
  }, [activeFacts, displayed, factIndex, isDeleting, variant]);

  if (variant === "question") {
    return (
      <div className="w-full max-w-[520px] overflow-hidden rounded-[22px] border border-[#e8e8e8] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.1)]">
        <div className="min-h-[80px] px-8 py-10 text-center">
          <p className="font-serif text-[clamp(1.5rem,3vw,2rem)] leading-snug text-[#0d0d0d]">
            <span>{questionDisplayed}</span>
            <TypewriterCursor />
          </p>
        </div>
        <FooterActions actionLabel="Explore" />
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-[22px] border border-[#e8e8e8] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
      <div className="min-h-[80px] px-5 pt-5 pb-4">
        <p className="text-[15px] leading-[1.55] text-[#0d0d0d] md:text-base">
          <span>{displayed}</span>
          <TypewriterCursor />
        </p>
      </div>
      <FooterActions actionLabel="Quick Facts" />
    </div>
  );
}
