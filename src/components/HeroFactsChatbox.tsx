"use client";

import { AiPromptCard } from "@/components/AiPromptCard";

type HeroFactsChatboxProps = {
  facts: string[];
};

export function HeroFactsChatbox({ facts }: HeroFactsChatboxProps) {
  return <AiPromptCard variant="facts" facts={facts} />;
}
