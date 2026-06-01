"use client";

import { useMemo } from "react";
import { ArticleEvidencePanel } from "@/components/media-narratives/ArticleEvidencePanel";
import { CoverageKeywordChips } from "@/components/media-narratives/CoverageKeywordChips";
import { CoverageTimelineChart } from "@/components/media-narratives/CoverageTimelineChart";
import { LanguagePairsModule } from "@/components/media-narratives/LanguagePairsModule";
import { MediaCoveragePanel } from "@/components/media-narratives/MediaCoveragePanel";
import { MediaFramingPanel } from "@/components/media-narratives/MediaFramingPanel";
import { NarrativeFramingExplorer } from "@/components/media-narratives/NarrativeFramingExplorer";
import { SectionSplitLayout } from "@/components/story/SectionSplitLayout";
import { useStoryExploration } from "@/context/StoryExplorationContext";
import {
  buildMediaCoverageInsights,
  buildMediaFramingInsights,
  dominantFrameForMonth,
  eventWindowForId,
  filterArticles,
} from "@/lib/data/mediaInsights";
import { buildFrameMonthlyFromArticles } from "@/lib/data/mediaFrameMonthly";
import { MEDIA_PERIOD_OPTIONS } from "@/lib/data/mediaFrames";

export function MediaNarrativesSection() {
  const ctx = useStoryExploration();
  const { monthly, frames, languagePairs, articles, summary } = ctx.mediaData;

  const frameMonthly = useMemo(
    () => buildFrameMonthlyFromArticles(articles),
    [articles],
  );

  const dominantFrameByMonth = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of monthly) {
      const dom = dominantFrameForMonth(monthly, row.month, articles);
      if (dom) map.set(row.month, dom);
    }
    return map;
  }, [monthly, articles]);

  const eventWindow = useMemo(
    () => (ctx.mediaEventId ? eventWindowForId(ctx.mediaEventId) : null),
    [ctx.mediaEventId],
  );

  const coverageInsights = useMemo(
    () =>
      buildMediaCoverageInsights(summary, monthly, {
        month: ctx.mediaMonth,
        keywords: ctx.mediaKeywords,
        articles,
      }),
    [summary, monthly, ctx.mediaMonth, ctx.mediaKeywords, articles],
  );

  const framingInsights = useMemo(
    () =>
      buildMediaFramingInsights(
        summary,
        frames,
        ctx.mediaPeriod,
        ctx.mediaFrameId,
        summary.frame_descriptions,
      ),
    [summary, frames, ctx.mediaPeriod, ctx.mediaFrameId],
  );

  const coverageEvidence = useMemo(() => {
    return filterArticles(articles, {
      month: eventWindow ? null : ctx.mediaMonth,
      keywords: ctx.mediaKeywords.length > 0 ? ctx.mediaKeywords : undefined,
      eventWindow: eventWindow
        ? {
            startMonth: eventWindow.startMonth,
            endMonth: eventWindow.endMonth,
          }
        : null,
      frameId: ctx.mediaFrameId,
    }).filter((a) => {
      if (ctx.brushRange) {
        return (
          a.month >= ctx.brushRange.startMonth &&
          a.month <= ctx.brushRange.endMonth
        );
      }
      return true;
    });
  }, [
    articles,
    ctx.mediaMonth,
    ctx.mediaKeywords,
    eventWindow,
    ctx.mediaFrameId,
    ctx.brushRange,
  ]);

  const periodFrames = useMemo(
    () => frames.filter((f) => f.period === ctx.mediaPeriod),
    [frames, ctx.mediaPeriod],
  );

  const framePairs = useMemo(() => {
    if (!ctx.mediaFrameId) return [];
    return languagePairs
      .filter((p) => p.frame_id === ctx.mediaFrameId)
      .slice(0, 8);
  }, [languagePairs, ctx.mediaFrameId]);

  const framingEvidence = useMemo(() => {
    return filterArticles(articles, {
      period: ctx.mediaPeriod,
      frameId: ctx.mediaFrameId,
      languagePair: ctx.mediaPair,
    });
  }, [articles, ctx.mediaPeriod, ctx.mediaFrameId, ctx.mediaPair]);

  const handleSelectEvent = (eventId: string | null) => {
    ctx.setMediaEventId(eventId);
    if (eventId) {
      const win = eventWindowForId(eventId);
      if (win) {
        ctx.setBrushRange({
          startMonth: win.startMonth,
          endMonth: win.endMonth,
        });
      }
      ctx.setMediaMonth(null);
    }
  };

  return (
    <div id="media-narratives" className="story-stack-cover bg-background">
      <section
        id="media-coverage"
        className="py-12 md:py-16"
        aria-label="Media coverage timeline"
      >
        <SectionSplitLayout
          narrative={
            <MediaCoveragePanel
              cards={coverageInsights.cards}
              contextLine={coverageInsights.contextLine}
            />
          }
          chart={
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-end gap-2">
                {(["total", "by_frame"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => ctx.setMediaView(v)}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-medium"
                    style={{
                      borderColor:
                        ctx.mediaView === v ? "#3a5c76" : "var(--border)",
                      backgroundColor:
                        ctx.mediaView === v ? "#3a5c7614" : "white",
                    }}
                  >
                    {v === "total" ? "Total volume" : "By frame"}
                  </button>
                ))}
              </div>
              <CoverageKeywordChips
                active={ctx.mediaKeywords}
                onChange={(k) => {
                  ctx.setMediaKeywords(k);
                  if (k.length > 0) ctx.setMediaEventId(null);
                }}
              />
              <CoverageTimelineChart
                monthly={monthly}
                frameMonthly={frameMonthly}
                activeKeywords={ctx.mediaKeywords}
                viewMode={ctx.mediaView}
                selectedMonth={ctx.mediaMonth}
                scrubMonth={ctx.scrubMonth}
                selectedEventId={ctx.mediaEventId}
                selectedFrameId={ctx.mediaFrameId}
                brushRange={ctx.brushRange}
                dominantFrameByMonth={dominantFrameByMonth}
                onSelectMonth={(m) => {
                  ctx.setMediaMonth(m);
                  if (m) ctx.setMediaEventId(null);
                }}
                onSelectEvent={handleSelectEvent}
                onBrushChange={ctx.setBrushRange}
                onScrubMonth={ctx.setScrubMonth}
              />
              <ArticleEvidencePanel
                articles={coverageEvidence}
                title="Recent headlines for this selection"
              />
            </div>
          }
        />
      </section>

      <section
        id="media-framing"
        className="border-t border-border py-12 md:py-16"
        aria-label="Narrative framing"
      >
        <SectionSplitLayout
          narrative={
            <div className="space-y-4">
              <MediaFramingPanel
                cards={framingInsights.cards}
                contextLine={framingInsights.contextLine}
                selectedFrameId={ctx.mediaFrameId}
              />
              <div className="flex flex-wrap gap-1">
                {MEDIA_PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => ctx.setMediaPeriod(opt.id)}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-medium"
                    style={{
                      borderColor:
                        ctx.mediaPeriod === opt.id
                          ? "#84583a"
                          : "var(--border)",
                      backgroundColor:
                        ctx.mediaPeriod === opt.id ? "#84583a14" : "white",
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          }
          chart={
            <div className="space-y-6">
              <NarrativeFramingExplorer
                frames={periodFrames}
                frameMonthly={frameMonthly}
                selectedFrameId={ctx.mediaFrameId}
                frameDescriptions={summary.frame_descriptions}
                onSelectFrame={(id) => {
                  ctx.setMediaFrameId(id);
                  ctx.setMediaPair(null);
                }}
              />
              {ctx.mediaFrameId ? (
                <LanguagePairsModule
                  pairs={framePairs}
                  selectedPair={ctx.mediaPair}
                  onSelectPair={ctx.setMediaPair}
                />
              ) : null}
              <ArticleEvidencePanel
                articles={framingEvidence}
                title="Article evidence by frame"
                limit={5}
              />
            </div>
          }
        />
      </section>
    </div>
  );
}
