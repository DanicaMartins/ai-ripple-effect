"use client";

type OccupationListProps = {
  occupations: string[];
  selected: string | null;
  onSelect: (occupation: string) => void;
};

function ChevronIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export function OccupationList({
  occupations,
  selected,
  onSelect,
}: OccupationListProps) {
  if (occupations.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        No occupations in this category.
      </p>
    );
  }

  return (
    <ul className="flex max-h-[min(70vh,520px)] flex-col gap-1.5 overflow-y-auto pr-1">
      {occupations.map((occupation) => {
        const isActive = selected === occupation;
        return (
          <li key={occupation}>
            <button
              type="button"
              onClick={() => onSelect(occupation)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors"
              style={{
                borderColor: isActive ? "#111" : "var(--border)",
                backgroundColor: isActive ? "#111" : "#fff",
                color: isActive ? "#fff" : "var(--text-primary)",
              }}
            >
              <span className="leading-snug">{occupation}</span>
              <span
                className="shrink-0 opacity-70"
                style={{ color: isActive ? "#fff" : "var(--text-muted)" }}
              >
                <ChevronIcon />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
