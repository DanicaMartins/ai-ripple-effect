"use client";

import {
  MAX_ACTIVE_KEYWORDS,
  MEDIA_KEYWORD_CHIPS,
  type MediaKeywordId,
} from "@/lib/data/mediaFrames";

type CoverageKeywordChipsProps = {
  active: MediaKeywordId[];
  onChange: (keywords: MediaKeywordId[]) => void;
};

export function CoverageKeywordChips({
  active,
  onChange,
}: CoverageKeywordChipsProps) {
  const toggle = (id: MediaKeywordId) => {
    if (active.includes(id)) {
      onChange(active.filter((k) => k !== id));
      return;
    }
    if (active.length >= MAX_ACTIVE_KEYWORDS) {
      onChange([...active.slice(1), id]);
      return;
    }
    onChange([...active, id]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {MEDIA_KEYWORD_CHIPS.map((chip) => {
        const isActive = active.includes(chip.id);
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => toggle(chip.id)}
            className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={{
              borderColor: isActive ? chip.color : "var(--border)",
              backgroundColor: isActive ? `${chip.color}18` : "white",
              color: isActive ? chip.color : "var(--text-secondary)",
            }}
          >
            {chip.label}
          </button>
        );
      })}
      {active.length >= MAX_ACTIVE_KEYWORDS && (
        <span className="self-center text-[10px] text-text-muted">
          Max {MAX_ACTIVE_KEYWORDS} keywords
        </span>
      )}
    </div>
  );
}
