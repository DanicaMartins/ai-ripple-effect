"use client";

export type ChartRange = "1Y" | "3Y" | "5Y" | "all";

const OPTIONS: { id: ChartRange; label: string }[] = [
  { id: "1Y", label: "1Y" },
  { id: "3Y", label: "3Y" },
  { id: "5Y", label: "5Y" },
  { id: "all", label: "All" },
];

type ChartRangeChipsProps = {
  value: ChartRange;
  onChange: (range: ChartRange) => void;
};

export function ChartRangeChips({ value, onChange }: ChartRangeChipsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors"
          style={{
            borderColor: value === opt.id ? "#3a5c76" : "var(--border)",
            backgroundColor: value === opt.id ? "#3a5c7612" : "white",
            color: value === opt.id ? "#3a5c76" : "var(--text-muted)",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
