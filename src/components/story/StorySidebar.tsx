"use client";

import { InsightRows, type InsightMode } from "@/components/growth-of-ai/InsightRows";
import { ModelFavoriteSelect } from "@/components/growth-of-ai/ModelFavoriteSelect";
import { CategoryChips } from "@/components/job-market/CategoryChips";
import { OccupationList } from "@/components/job-market/drill-down/OccupationList";
import {
  useStoryExploration,
  type StoryChapterId,
} from "@/context/StoryExplorationContext";
import {
  handleGrowthModeSelect,
  useStorySidebarSync,
} from "@/hooks/useStorySidebarSync";
import { useStoryUrlState } from "@/hooks/useStoryUrlState";
import {
  JOB_CATEGORY_LABELS,
  type JobCategoryId,
} from "@/lib/data/jobCategories";
import {
  buildOccupationDetailMetrics,
  defaultOccupationForCategory,
  getOccupationSeries,
  listOccupationsForCategory,
} from "@/lib/data/occupationDetail";
import { MEDIA_PERIOD_OPTIONS } from "@/lib/data/mediaFrames";

const CHAPTERS: { id: StoryChapterId; label: string }[] = [
  { id: "models", label: "Models" },
  { id: "job-market", label: "Jobs" },
  { id: "media-narratives", label: "Media" },
  { id: "methodology", label: "Methods" },
];

function ContextMetrics() {
  const { sidebarInsights } = useStoryExploration();
  if (sidebarInsights.length === 0) return null;
  return (
    <dl className="mt-4 grid grid-cols-2 gap-3">
      {sidebarInsights.slice(0, 4).map((card) => (
        <div
          key={card.id}
          className="rounded-md border border-border bg-white px-2.5 py-2"
        >
          <dd className="text-lg font-semibold tabular-nums leading-none text-[#3a5c76]">
            {card.value}
          </dd>
          <dt className="mt-1.5 text-[10px] font-medium leading-snug text-text-primary">
            {card.title}
          </dt>
          <p className="mt-0.5 text-[9px] leading-snug text-text-muted">
            {card.explanation}
          </p>
        </div>
      ))}
    </dl>
  );
}

function ChapterControls() {
  const ctx = useStoryExploration();

  const favoriteValue = ctx.selectedModel
    ? `${ctx.selectedModel.model_name}|${ctx.selectedModel.release_date.toISOString()}`
    : "";

  const categoryLabel =
    ctx.jobCategory !== "all" ? JOB_CATEGORY_LABELS[ctx.jobCategory] : null;

  const occupations = categoryLabel
    ? listOccupationsForCategory(ctx.jobData.heatmap, categoryLabel)
    : [];

  const occupationMetrics =
    ctx.jobDrillDown && categoryLabel
      ? buildOccupationDetailMetrics(
          getOccupationSeries(
            ctx.jobData.heatmap,
            categoryLabel,
            ctx.jobDrillDown.occupation,
          ),
          ctx.jobDrillDown.occupation,
          categoryLabel,
        )
      : null;

  const handleCategoryChange = (id: JobCategoryId) => {
    ctx.setJobCategory(id);
    ctx.setJobActiveInsightId(null);
    ctx.setJobHighlight(null);
    if (id !== "all") {
      const label = JOB_CATEGORY_LABELS[id];
      const occ = defaultOccupationForCategory(ctx.jobData.heatmap, label);
      if (occ) ctx.setJobDrillDown({ categoryId: id, occupation: occ });
    } else {
      ctx.setJobDrillDown(null);
    }
  };

  const handleInsightSelect = (mode: InsightMode) => {
    handleGrowthModeSelect(mode, ctx, ctx.growthInsights);
  };

  if (ctx.activeChapter === "models") {
    return (
      <div className="space-y-4">
        <InsightRows
          activeMode={ctx.activeMode}
          insights={ctx.growthInsights}
          onSelectMode={handleInsightSelect}
          layout="vertical"
        />
        <ModelFavoriteSelect
          models={ctx.growthInsights.modelsInRange}
          value={favoriteValue}
          onChange={(model) => {
            ctx.onSelectModel(model);
            ctx.growthChartRef.current?.scrollToModel(model);
            ctx.pushTrail({
              label: model.model_name,
              restore: () => ctx.onSelectModel(model),
            });
          }}
        />
      </div>
    );
  }

  if (ctx.activeChapter === "job-market") {
    return (
      <div className="space-y-4">
        <CategoryChips active={ctx.jobCategory} onChange={handleCategoryChange} />
        {categoryLabel && ctx.jobDrillDown ? (
          <>
            <OccupationList
              occupations={occupations}
              selected={ctx.jobDrillDown.occupation}
              onSelect={(occupation) =>
                ctx.setJobDrillDown({ ...ctx.jobDrillDown!, occupation })
              }
            />
            {occupationMetrics ? (
              <dl className="space-y-2 rounded-md border border-border bg-white p-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-text-muted">Latest index</dt>
                  <dd className="tabular-nums font-medium">
                    {occupationMetrics.latestIndex.toFixed(0)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-text-muted">vs Mar 2020</dt>
                  <dd className="tabular-nums font-medium">
                    {occupationMetrics.changeVsBaseline > 0 ? "+" : ""}
                    {occupationMetrics.changeVsBaseline.toFixed(0)}%
                  </dd>
                </div>
              </dl>
            ) : null}
          </>
        ) : (
          <p className="text-xs leading-snug text-text-muted">
            Pick a sector to compare occupations. Scrub the line chart to read
            month-level changes.
          </p>
        )}
      </div>
    );
  }

  if (ctx.activeChapter === "media-narratives") {
    return (
      <div className="space-y-3">
        <div className="flex gap-1">
          {(["coverage", "framing"] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => {
                ctx.setMediaSubChapter(sub);
                document
                  .getElementById(
                    sub === "framing" ? "media-framing" : "media-coverage",
                  )
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex-1 rounded-md border px-2 py-1.5 text-[10px] font-medium capitalize transition-colors"
              style={{
                borderColor:
                  ctx.mediaSubChapter === sub ? "#84583a" : "var(--border)",
                backgroundColor:
                  ctx.mediaSubChapter === sub ? "#84583a14" : "white",
              }}
            >
              {sub}
            </button>
          ))}
        </div>
        {ctx.mediaSubChapter === "framing" ? (
          <div className="flex flex-wrap gap-1">
            {MEDIA_PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => ctx.setMediaPeriod(opt.id)}
                className="rounded-full border px-2 py-0.5 text-[10px]"
                style={{
                  borderColor:
                    ctx.mediaPeriod === opt.id ? "#84583a" : "var(--border)",
                  backgroundColor:
                    ctx.mediaPeriod === opt.id ? "#84583a14" : "white",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1">
            {(["total", "by_frame"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => ctx.setMediaView(v)}
                className="rounded-full border px-2 py-0.5 text-[10px]"
                style={{
                  borderColor:
                    ctx.mediaView === v ? "#3a5c76" : "var(--border)",
                  backgroundColor:
                    ctx.mediaView === v ? "#3a5c7614" : "white",
                }}
              >
                {v === "total" ? "Total volume" : "By narrative frame"}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <p className="text-xs leading-relaxed text-text-secondary">
      Capability scores, job indices, and media frames are documented in the
      methodology section.
    </p>
  );
}

export function StorySidebar() {
  const ctx = useStoryExploration();
  useStorySidebarSync(ctx.growthInsights);
  useStoryUrlState(ctx);

  const activeChapterLabel =
    CHAPTERS.find((c) => c.id === ctx.activeChapter)?.label ?? "";

  return (
    <>
      <button
        type="button"
        className="story-explore-mobile-toggle lg:hidden"
        onClick={() => ctx.setSidebarOpen(!ctx.sidebarOpen)}
        aria-expanded={ctx.sidebarOpen}
      >
        {ctx.sidebarOpen ? "Close" : "Explore"}
      </button>

      <aside
        className={`story-explore-panel ${ctx.sidebarOpen ? "is-open" : ""}`}
        aria-label="Story exploration panel"
      >
        <div className="story-explore-panel-inner">
          <header className="border-b border-border pb-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-text-muted">
              AI Ripple Effect
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Scroll the charts — this panel updates with your selection.
            </p>
          </header>

          <nav className="mt-4" aria-label="Chapters">
            <div className="flex flex-wrap gap-1">
              {CHAPTERS.map((ch) => {
                const active = ctx.activeChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      ctx.scrollToChapter(ch.id);
                      ctx.setSidebarOpen(false);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: active ? "#111" : "#f3f1ee",
                      color: active ? "#fff" : "var(--text-secondary)",
                    }}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>
          </nav>

          <section className="mt-5 rounded-lg border border-border bg-surface-muted/40 p-4">
            <p className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
              {activeChapterLabel}
            </p>
            <h2 className="mt-2 font-serif text-xl leading-snug text-text-primary">
              {ctx.nowExploring.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {ctx.nowExploring.subtitle}
            </p>
            {ctx.nowExploring.footnote ? (
              <p className="mt-2 text-xs text-text-muted">
                {ctx.nowExploring.footnote}
              </p>
            ) : null}
            {ctx.crossChapterEcho ? (
              <p className="mt-3 border-t border-border-subtle pt-3 text-xs leading-snug text-[#84583a]">
                {ctx.crossChapterEcho}
              </p>
            ) : null}
            <ContextMetrics />
          </section>

          <section className="mt-5">
            <p className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
              Adjust view
            </p>
            <div className="mt-3">
              <ChapterControls />
            </div>
          </section>

          {ctx.trail.length > 0 ? (
            <section className="mt-5 border-t border-border pt-4">
              <p className="text-[10px] uppercase tracking-wide text-text-muted">
                Recent
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {ctx.trail.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={t.restore}
                    className="rounded-full border border-border bg-white px-2 py-0.5 text-[10px] text-text-secondary hover:bg-surface-muted"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <footer className="mt-auto border-t border-border pt-4">
            <button
              type="button"
              onClick={ctx.clearExploration}
              className="text-[10px] text-text-muted underline-offset-2 hover:underline"
            >
              Reset selection (Esc)
            </button>
          </footer>
        </div>
      </aside>

      {ctx.sidebarOpen ? (
        <button
          type="button"
          className="story-explore-backdrop lg:hidden"
          aria-label="Close panel"
          onClick={() => ctx.setSidebarOpen(false)}
        />
      ) : null}
    </>
  );
}
