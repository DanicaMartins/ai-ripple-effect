import type { ReactNode } from "react";

type SectionSplitLayoutProps = {
  narrative: ReactNode;
  chart: ReactNode;
  className?: string;
};

/** Per-chapter ~26% narrative column + ~74% chart (original layout). */
export function SectionSplitLayout({
  narrative,
  chart,
  className = "",
}: SectionSplitLayoutProps) {
  return (
    <div
      className={`section-shell grid gap-8 lg:grid-cols-[minmax(0,26%)_minmax(0,1fr)] lg:items-start lg:gap-10 ${className}`}
    >
      <aside className="min-w-0 lg:sticky lg:top-[calc(var(--nav-height)+1rem)] lg:max-h-[calc(100vh-var(--nav-height)-2rem)] lg:overflow-y-auto">
        {narrative}
      </aside>
      <div className="min-w-0">{chart}</div>
    </div>
  );
}
