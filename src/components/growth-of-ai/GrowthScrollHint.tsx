type GrowthScrollHintProps = {
  opacity?: number;
  variant?: "explore" | "scroll";
};

export function GrowthScrollHint({
  opacity = 1,
  variant = "explore",
}: GrowthScrollHintProps) {
  if (opacity <= 0) return null;

  const copy =
    variant === "scroll"
      ? "To explore this website keep scrolling"
      : "Pinch or ⌘+scroll to explore the timeline";

  return (
    <p
      className={`pointer-events-none absolute bottom-2 left-1/2 z-30 -translate-x-1/2 text-center text-text-muted transition-opacity duration-300 ${
        variant === "scroll" ? "font-serif text-lg font-semibold" : "text-base"
      }`}
      style={{ opacity }}
      aria-hidden
    >
      {copy}
    </p>
  );
}
