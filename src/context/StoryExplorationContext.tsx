"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { InsightMode } from "@/components/growth-of-ai/InsightRows";
import type { TimelineChartHandle } from "@/components/growth-of-ai/ModelReleaseTimelineChart";
import type { DrillDownSelection } from "@/components/job-market/drill-down/OccupationDrillDownSection";
import type { ModelReleaseDatum } from "@/lib/data";
import type { JobCategoryId } from "@/lib/data/jobCategories";
import type {
  JobInsightHighlight,
  JobMarketInsights,
} from "@/lib/data/jobInsights";
import type { GrowthInsights } from "@/lib/data/modelFamilies";
import type {
  MediaFrameId,
  MediaKeywordId,
  MediaPeriodId,
} from "@/lib/data/mediaFrames";
import type { OccupationMetadataMap } from "@/lib/data/loadOccupationMetadata";
import type { SerializedJobPostingData } from "@/lib/data/loadJobPostings";
import type { SerializedMediaNarrativeData } from "@/lib/data/loadMediaNarratives";
import type { BrushRange } from "@/lib/viz/monthUtils";

export type StoryChapterId =
  | "models"
  | "job-market"
  | "media-narratives"
  | "methodology";

export type MediaSubChapter = "coverage" | "framing";
export type MediaCoverageView = "total" | "by_frame";

export type TrailEntry = {
  id: string;
  label: string;
  restore: () => void;
};

export type SidebarInsight = {
  id: string;
  title: string;
  value: string;
  explanation: string;
};

export type NowExploringState = {
  title: string;
  subtitle: string;
  footnote?: string;
};

type StoryExplorationProviderProps = {
  children: ReactNode;
  models: ModelReleaseDatum[];
  growthInsights: GrowthInsights;
  jobData: SerializedJobPostingData;
  jobInsights: JobMarketInsights;
  occupationMetadata: OccupationMetadataMap;
  mediaData: SerializedMediaNarrativeData;
  activeMode: InsightMode;
  onModeChange: (mode: InsightMode) => void;
  selectedModel: ModelReleaseDatum | null;
  onSelectModel: (model: ModelReleaseDatum | null) => void;
};

type StoryExplorationContextValue = Omit<
  StoryExplorationProviderProps,
  "children"
> & {
  activeChapter: StoryChapterId;
  setActiveChapter: (id: StoryChapterId) => void;
  registerChapterRef: (id: StoryChapterId, el: HTMLElement | null) => void;
  scrollToChapter: (id: StoryChapterId) => void;

  growthChartRef: React.MutableRefObject<TimelineChartHandle | null>;
  compareModel: ModelReleaseDatum | null;
  setCompareModel: (model: ModelReleaseDatum | null) => void;
  scrubMonth: string | null;
  setScrubMonth: (month: string | null) => void;
  brushRange: BrushRange;
  setBrushRange: (range: BrushRange) => void;

  jobCategory: JobCategoryId;
  setJobCategory: (id: JobCategoryId) => void;
  jobHighlight: JobInsightHighlight | null;
  setJobHighlight: (h: JobInsightHighlight | null) => void;
  jobDrillDown: DrillDownSelection | null;
  setJobDrillDown: (d: DrillDownSelection | null) => void;
  jobActiveInsightId: string | null;
  setJobActiveInsightId: (id: string | null) => void;

  mediaSubChapter: MediaSubChapter;
  setMediaSubChapter: (s: MediaSubChapter) => void;
  mediaPeriod: MediaPeriodId;
  setMediaPeriod: (p: MediaPeriodId) => void;
  mediaView: MediaCoverageView;
  setMediaView: (v: MediaCoverageView) => void;
  mediaMonth: string | null;
  setMediaMonth: (m: string | null) => void;
  mediaKeywords: MediaKeywordId[];
  setMediaKeywords: (k: MediaKeywordId[]) => void;
  mediaFrameId: MediaFrameId | null;
  setMediaFrameId: (id: MediaFrameId | null) => void;
  mediaEventId: string | null;
  setMediaEventId: (id: string | null) => void;
  mediaPair: { ai_term: string; work_term: string } | null;
  setMediaPair: (p: { ai_term: string; work_term: string } | null) => void;

  sidebarInsights: SidebarInsight[];
  setSidebarInsights: (cards: SidebarInsight[]) => void;
  nowExploring: NowExploringState;
  setNowExploring: (state: NowExploringState) => void;
  trail: TrailEntry[];
  pushTrail: (entry: Omit<TrailEntry, "id">) => void;
  clearExploration: () => void;
  growthScrubSummary: string | null;
  setGrowthScrubSummary: (s: string | null) => void;
  crossChapterEcho: string | null;
  setCrossChapterEcho: (s: string | null) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  growthProgress: number;
  setGrowthProgress: (p: number) => void;
};

const StoryExplorationContext =
  createContext<StoryExplorationContextValue | null>(null);

export function StoryExplorationProvider({
  children,
  onSelectModel,
  onModeChange,
  mediaData,
  ...providerProps
}: StoryExplorationProviderProps) {
  const chapterRefs = useRef(new Map<StoryChapterId, HTMLElement | null>());
  const growthChartRef = useRef<TimelineChartHandle | null>(null);
  const [activeChapter, setActiveChapter] =
    useState<StoryChapterId>("models");

  const [compareModel, setCompareModel] = useState<ModelReleaseDatum | null>(
    null,
  );
  const [scrubMonth, setScrubMonth] = useState<string | null>(null);
  const [brushRange, setBrushRange] = useState<BrushRange>(null);

  const [jobCategory, setJobCategory] = useState<JobCategoryId>("knowledge");
  const [jobHighlight, setJobHighlight] = useState<JobInsightHighlight | null>(
    null,
  );
  const [jobDrillDown, setJobDrillDown] = useState<DrillDownSelection | null>(
    null,
  );
  const [jobActiveInsightId, setJobActiveInsightId] = useState<string | null>(
    null,
  );

  const [mediaSubChapter, setMediaSubChapter] =
    useState<MediaSubChapter>("coverage");
  const [mediaPeriod, setMediaPeriod] = useState<MediaPeriodId>("all");
  const [mediaView, setMediaView] = useState<MediaCoverageView>("total");
  const [mediaMonth, setMediaMonth] = useState<string | null>(
    mediaData.summary.peak_month,
  );
  const [mediaKeywords, setMediaKeywords] = useState<MediaKeywordId[]>([]);
  const [mediaFrameId, setMediaFrameId] = useState<MediaFrameId | null>(null);
  const [mediaEventId, setMediaEventId] = useState<string | null>(null);
  const [mediaPair, setMediaPair] = useState<{
    ai_term: string;
    work_term: string;
  } | null>(null);

  const [sidebarInsights, setSidebarInsights] = useState<SidebarInsight[]>([]);
  const [nowExploring, setNowExploring] = useState<NowExploringState>({
    title: "Explore the timeline",
    subtitle: "Click a model or scrub months to begin.",
  });
  const [trail, setTrail] = useState<TrailEntry[]>([]);
  const [growthScrubSummary, setGrowthScrubSummary] = useState<string | null>(
    null,
  );
  const [crossChapterEcho, setCrossChapterEcho] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [growthProgress, setGrowthProgress] = useState(0);

  const registerChapterRef = useCallback(
    (id: StoryChapterId, el: HTMLElement | null) => {
      chapterRefs.current.set(id, el);
    },
    [],
  );

  const scrollToChapter = useCallback((id: StoryChapterId) => {
    chapterRefs.current.get(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const pushTrail = useCallback((entry: Omit<TrailEntry, "id">) => {
    const id = `${Date.now()}-${entry.label}`;
    setTrail((prev) => [{ ...entry, id }, ...prev].slice(0, 5));
  }, []);

  const clearExploration = useCallback(() => {
    onSelectModel(null);
    setCompareModel(null);
    setScrubMonth(null);
    setBrushRange(null);
    setJobHighlight(null);
    setMediaFrameId(null);
    setMediaPair(null);
    setMediaKeywords([]);
    setNowExploring({
      title: "Selection cleared",
      subtitle: "Pick a chart element to explore again.",
    });
  }, [onSelectModel]);

  useEffect(() => {
    const ids: StoryChapterId[] = [
      "models",
      "job-market",
      "media-narratives",
      "methodology",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target.getAttribute("data-chapter-id");
        if (top) setActiveChapter(top as StoryChapterId);
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: [0, 0.2, 0.45] },
    );
    for (const id of ids) {
      const el = chapterRefs.current.get(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearExploration();
        return;
      }
      if (e.target instanceof HTMLInputElement) return;
      const map: Record<string, StoryChapterId> = {
        "1": "models",
        "2": "job-market",
        "3": "media-narratives",
        "4": "methodology",
      };
      if (map[e.key]) scrollToChapter(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [clearExploration, scrollToChapter]);

  const value = useMemo(
    (): StoryExplorationContextValue => ({
      ...providerProps,
      mediaData,
      onModeChange,
      onSelectModel,
      activeMode: providerProps.activeMode,
      selectedModel: providerProps.selectedModel,
      activeChapter,
      setActiveChapter,
      registerChapterRef,
      scrollToChapter,
      growthChartRef,
      compareModel,
      setCompareModel,
      scrubMonth,
      setScrubMonth,
      brushRange,
      setBrushRange,
      jobCategory,
      setJobCategory,
      jobHighlight,
      setJobHighlight,
      jobDrillDown,
      setJobDrillDown,
      jobActiveInsightId,
      setJobActiveInsightId,
      mediaSubChapter,
      setMediaSubChapter,
      mediaPeriod,
      setMediaPeriod,
      mediaView,
      setMediaView,
      mediaMonth,
      setMediaMonth,
      mediaKeywords,
      setMediaKeywords,
      mediaFrameId,
      setMediaFrameId,
      mediaEventId,
      setMediaEventId,
      mediaPair,
      setMediaPair,
      sidebarInsights,
      setSidebarInsights,
      nowExploring,
      setNowExploring,
      trail,
      pushTrail,
      clearExploration,
      growthScrubSummary,
      setGrowthScrubSummary,
      crossChapterEcho,
      setCrossChapterEcho,
      sidebarOpen,
      setSidebarOpen,
      growthProgress,
      setGrowthProgress,
    }),
    [
      providerProps,
      mediaData,
      onModeChange,
      onSelectModel,
      activeChapter,
      registerChapterRef,
      scrollToChapter,
      compareModel,
      scrubMonth,
      brushRange,
      jobCategory,
      jobHighlight,
      jobDrillDown,
      jobActiveInsightId,
      mediaSubChapter,
      mediaPeriod,
      mediaView,
      mediaMonth,
      mediaKeywords,
      mediaFrameId,
      mediaEventId,
      mediaPair,
      sidebarInsights,
      nowExploring,
      trail,
      pushTrail,
      clearExploration,
      growthScrubSummary,
      crossChapterEcho,
      sidebarOpen,
      growthProgress,
    ],
  );

  return (
    <StoryExplorationContext.Provider value={value}>
      {children}
    </StoryExplorationContext.Provider>
  );
}

export function useStoryExploration() {
  const ctx = useContext(StoryExplorationContext);
  if (!ctx) {
    throw new Error(
      "useStoryExploration must be used within StoryExplorationProvider",
    );
  }
  return ctx;
}
