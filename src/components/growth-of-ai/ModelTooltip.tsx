"use client";

type ModelTooltipProps = {
  modelName: string;
  organization: string;
  capabilityScore: number;
  releaseDate: Date;
  x: number;
  y: number;
};

export function ModelTooltip({
  modelName,
  organization,
  capabilityScore,
  releaseDate,
  x,
  y,
}: ModelTooltipProps) {
  const formattedDate = releaseDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div
      className="pointer-events-none absolute z-20 rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-md"
      style={{
        left: x + 12,
        top: Math.max(8, y - 8),
        transform: "translateY(-100%)",
      }}
    >
      <p className="font-medium text-text-primary">{modelName}</p>
      <p className="mt-0.5 text-text-secondary">{organization}</p>
      <p className="mt-1 tabular-nums text-text-muted">
        Capability index: {capabilityScore.toFixed(1)}
      </p>
      <p className="mt-0.5 text-text-muted">{formattedDate}</p>
    </div>
  );
}
