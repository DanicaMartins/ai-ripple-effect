"use client";

type TimelineChartControlsProps = {
  panMode: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onTogglePanMode: () => void;
};

export function TimelineChartControls({
  panMode,
  onZoomIn,
  onZoomOut,
  onReset,
  onTogglePanMode,
}: TimelineChartControlsProps) {
  const btn =
    "rounded-md border border-border bg-white px-2.5 py-1.5 text-xs text-text-secondary transition hover:bg-surface-muted hover:text-text-primary";

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pb-2">
      <button type="button" className={btn} onClick={onZoomIn} aria-label="Zoom in">
        Zoom in
      </button>
      <button type="button" className={btn} onClick={onZoomOut} aria-label="Zoom out">
        Zoom out
      </button>
      <button type="button" className={btn} onClick={onReset}>
        Reset timeline
      </button>
      <button
        type="button"
        className={`${btn} ${panMode ? "border-accent text-text-primary" : ""}`}
        onClick={onTogglePanMode}
        aria-pressed={panMode}
        title="Pan mode — drag to move timeline"
      >
        Pan
      </button>
    </div>
  );
}
