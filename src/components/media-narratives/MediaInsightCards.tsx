"use client";

import type { MediaInsightCard } from "@/lib/data/mediaInsights";

type MediaInsightCardsProps = {
  cards: MediaInsightCard[];
  accentColor?: string;
};

export function MediaInsightCards({
  cards,
  accentColor = "#3a5c76",
}: MediaInsightCardsProps) {
  return (
    <ul className="space-y-0 border-t border-border">
      {cards.map((card) => (
        <li key={card.id} className="border-b border-border py-4">
          <span
            className="text-2xl font-semibold leading-none tracking-tight tabular-nums text-text-primary"
            style={{ color: accentColor }}
          >
            {card.value}
          </span>
          <p className="mt-2 text-sm font-medium text-text-primary">
            {card.title}
          </p>
          <p className="mt-1 text-sm leading-snug text-text-secondary">
            {card.explanation}
          </p>
        </li>
      ))}
    </ul>
  );
}
