"use client";

type MetricRow = { label: string; value: string };

type RichTooltipProps = {
  title: string;
  rows?: MetricRow[];
  footnote?: string;
  x: number;
  y: number;
  maxWidth?: number;
};

export function RichTooltip({
  title,
  rows = [],
  footnote,
  x,
  y,
  maxWidth = 220,
}: RichTooltipProps) {
  return (
    <div
      className="pointer-events-none absolute z-30 rounded-lg border border-border bg-white px-3 py-2.5 text-xs shadow-md"
      style={{
        left: x,
        top: y,
        maxWidth,
        transform: "translateY(-100%)",
      }}
    >
      <p className="font-medium text-text-primary">{title}</p>
      {rows.length > 0 && (
        <dl className="mt-2 space-y-1">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-text-muted">{row.label}</dt>
              <dd className="tabular-nums text-text-secondary">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {footnote ? (
        <p className="mt-2 border-t border-border-subtle pt-2 text-[10px] leading-snug text-text-muted">
          {footnote}
        </p>
      ) : null}
    </div>
  );
}
