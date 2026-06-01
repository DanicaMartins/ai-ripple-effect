"use client";

import type { MediaLanguagePairRow } from "@/lib/data/loadMediaNarratives";

type LanguagePairsModuleProps = {
  pairs: MediaLanguagePairRow[];
  selectedPair: { ai_term: string; work_term: string } | null;
  onSelectPair: (pair: { ai_term: string; work_term: string } | null) => void;
};

export function LanguagePairsModule({
  pairs,
  selectedPair,
  onSelectPair,
}: LanguagePairsModuleProps) {
  if (pairs.length === 0) return null;

  return (
    <div className="mt-8 border-t border-border pt-6">
      <h3 className="text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
        AI × Work language pairs
      </h3>
      <ul className="mt-4 space-y-2">
        {pairs.map((pair) => {
          const isActive =
            selectedPair?.ai_term === pair.ai_term &&
            selectedPair?.work_term === pair.work_term;
          return (
            <li key={`${pair.ai_term}-${pair.work_term}`}>
              <button
                type="button"
                onClick={() =>
                  onSelectPair(
                    isActive
                      ? null
                      : {
                          ai_term: pair.ai_term,
                          work_term: pair.work_term,
                        },
                  )
                }
                className="flex w-full flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors"
                style={{
                  borderColor: isActive ? "#3a5c76" : "var(--border)",
                  backgroundColor: isActive ? "#3a5c7610" : "white",
                }}
              >
                <span className="rounded bg-surface-muted px-2 py-0.5 text-xs font-medium text-text-primary">
                  {pair.ai_term}
                </span>
                <span className="text-text-muted" aria-hidden>
                  →
                </span>
                <span className="rounded bg-surface-muted px-2 py-0.5 text-xs font-medium text-text-primary">
                  {pair.work_term}
                </span>
                <span className="ml-auto text-xs tabular-nums text-text-secondary">
                  {pair.count.toLocaleString("en-US")} ·{" "}
                  {(pair.share_of_frame * 100).toFixed(1)}%
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
