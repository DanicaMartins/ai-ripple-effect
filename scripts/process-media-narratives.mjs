/**
 * Process ai_jobs_master_dataset.csv into frontend-ready media narrative files.
 * Run: npm run process:media
 */
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { csvParse } from "d3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const KEYWORD_CHIPS = [
  {
    id: "ai",
    label: "AI",
    match: (text, ai, work) =>
      /\bai\b/.test(text) ||
      ai.has("ai") ||
      ai.has("artificial intelligence") ||
      ai.has("generative ai") ||
      ai.has("generative"),
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    match: (text, ai) => /\bchatgpt\b/.test(text) || ai.has("chatgpt"),
  },
  {
    id: "jobs",
    label: "jobs",
    match: (text, _ai, work) =>
      /\bjobs?\b/.test(text) || work.has("jobs") || work.has("job"),
  },
  {
    id: "layoffs",
    label: "layoffs",
    match: (text, _ai, work) =>
      /\blayoff/.test(text) ||
      work.has("layoffs") ||
      work.has("job cuts") ||
      work.has("lays off"),
  },
  {
    id: "hiring",
    label: "hiring",
    match: (text, _ai, work) => /\bhiring\b/.test(text) || work.has("hiring"),
  },
  {
    id: "workers",
    label: "workers",
    match: (text, _ai, work) =>
      /\bworkers?\b/.test(text) || work.has("workers") || work.has("worker"),
  },
  {
    id: "skills",
    label: "skills / reskilling",
    match: (text, _ai, work) =>
      /\bskill/.test(text) ||
      /\breskill/.test(text) ||
      work.has("skills") ||
      work.has("reskilling"),
  },
  {
    id: "automation",
    label: "automation",
    match: (text, ai) => /\bautomation\b/.test(text) || ai.has("automation"),
  },
  {
    id: "productivity",
    label: "productivity",
    match: (text) => /\bproductiv/.test(text),
  },
];

const FRAME_RULES = [
  {
    id: "job_loss",
    label: "Job Loss / Displacement",
    description: "Layoffs, cuts, and displacement tied to AI",
    test: (text, ai, work) =>
      /\blayoff/.test(text) ||
      /\bjob cut/.test(text) ||
      /\blays off\b/.test(text) ||
      work.has("layoffs") ||
      work.has("job cuts") ||
      work.has("lays off"),
  },
  {
    id: "hiring",
    label: "Hiring / Recruiting",
    description: "Hiring, talent, and recruiting narratives",
    test: (text, _ai, work) =>
      /\bhiring\b/.test(text) ||
      /\brecruit/.test(text) ||
      work.has("hiring") ||
      work.has("talent"),
  },
  {
    id: "skills",
    label: "Skills / Reskilling",
    description: "Workforce skills, training, and reskilling",
    test: (text, _ai, work) =>
      /\bskill/.test(text) ||
      /\breskill/.test(text) ||
      work.has("skills"),
  },
  {
    id: "productivity",
    label: "Productivity / Efficiency",
    description: "Productivity, efficiency, and automation at work",
    test: (text, ai) =>
      /\bproductiv/.test(text) ||
      /\befficien/.test(text) ||
      ai.has("automation") ||
      /\bautomation\b/.test(text),
  },
  {
    id: "policy",
    label: "Policy / Regulation",
    description: "Policy, regulation, and governance of AI at work",
    test: (text) =>
      /\bregulat/.test(text) ||
      /\bpolicy\b/.test(text) ||
      /\blegislat/.test(text),
  },
  {
    id: "ai_industry",
    label: "AI Industry",
    description: "Tech companies, models, and the AI business",
    test: (_text, ai) => {
      const industry = new Set([
        "openai",
        "anthropic",
        "nvidia",
        "microsoft",
        "intel",
        "ibm",
        "salesforce",
        "alphabet",
        "aws",
        "machine learning",
      ]);
      for (const term of ai) {
        if (industry.has(term)) return true;
      }
      return false;
    },
  },
  {
    id: "future_work",
    label: "Future of Work",
    description: "Workforce change, jobs, and the evolving workplace",
    test: (text, _ai, work) =>
      /\bfuture of work\b/.test(text) ||
      work.has("workforce") ||
      work.has("workplace") ||
      work.has("workers") ||
      work.has("jobs") ||
      work.has("job"),
  },
  {
    id: "other",
    label: "Other",
    description: "Headlines not matching a primary frame rule",
    test: () => true,
  },
];

const PERIODS = [
  { id: "all", label: "All", test: () => true },
  {
    id: "2020-2022",
    label: "2020–2022",
    test: (year) => year >= 2020 && year <= 2022,
  },
  {
    id: "2023-2024",
    label: "2023–2024",
    test: (year) => year >= 2023 && year <= 2024,
  },
  {
    id: "2025-2026",
    label: "2025–2026",
    test: (year) => year >= 2025 && year <= 2026,
  },
];

function splitSignals(raw) {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

function escapeCsv(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function assignFrame(row) {
  const title = (row.normalized_title || row.title || "").toLowerCase();
  const ai = splitSignals(row.ai_signals);
  const work = splitSignals(row.work_signals);
  const text = `${title} ${[...ai].join(" ")} ${[...work].join(" ")}`;

  for (const rule of FRAME_RULES) {
    if (rule.id === "other") continue;
    if (rule.test(text, ai, work)) {
      return { frameId: rule.id, frameLabel: rule.label };
    }
  }
  return { frameId: "other", frameLabel: "Other" };
}

function matchKeywords(row) {
  const title = (row.normalized_title || row.title || "").toLowerCase();
  const ai = splitSignals(row.ai_signals);
  const work = splitSignals(row.work_signals);
  return KEYWORD_CHIPS.filter((chip) => chip.match(title, ai, work)).map(
    (c) => c.id,
  );
}

function yearFromRow(row) {
  const y = Number(row.year);
  if (!Number.isNaN(y)) return y;
  const m = row.month?.slice(0, 4);
  return m ? Number(m) : 0;
}

async function main() {
  const rawPath = path.join(ROOT, "ai_jobs_master_dataset.csv");
  const outDir = path.join(ROOT, "data", "processed");
  const publicDir = path.join(ROOT, "public", "data");

  const csvText = await readFile(rawPath, "utf-8");
  const allRows = csvParse(csvText);
  const rows = allRows.filter(
    (r) => String(r.keep_for_visualization).toLowerCase() === "true",
  );

  const articles = [];
  /** @type {Map<string, { total: number, keywords: Record<string, number>, frames: Record<string, number> }>} */
  const monthBuckets = new Map();

  for (const row of rows) {
    const month = row.month;
    if (!month) continue;

    const { frameId, frameLabel } = assignFrame(row);
    const keywords = matchKeywords(row);
    const year = yearFromRow(row);
    const aiTerms = [...splitSignals(row.ai_signals)];
    const workTerms = [...splitSignals(row.work_signals)];

    articles.push({
      article_id: row.article_id,
      title: row.title,
      url: row.url || "",
      publication_date: row.publication_date,
      month,
      year,
      source_name: row.source_name || "",
      source_domain: row.source_domain || "",
      relevance_label: row.relevance_label || "",
      relevance_score: Number(row.relevance_score) || 0,
      frame_id: frameId,
      frame_label: frameLabel,
      ai_terms: aiTerms,
      work_terms: workTerms,
      matched_keywords: keywords,
    });

    if (!monthBuckets.has(month)) {
      monthBuckets.set(month, {
        total: 0,
        keywords: Object.fromEntries(KEYWORD_CHIPS.map((c) => [c.id, 0])),
        frames: {},
      });
    }
    const bucket = monthBuckets.get(month);
    bucket.total += 1;
    for (const kw of keywords) {
      bucket.keywords[kw] = (bucket.keywords[kw] ?? 0) + 1;
    }
    bucket.frames[frameId] = (bucket.frames[frameId] ?? 0) + 1;
  }

  const months = [...monthBuckets.keys()].sort();
  const keywordIds = KEYWORD_CHIPS.map((c) => c.id);

  const monthlyRows = months.map((month) => {
    const b = monthBuckets.get(month);
    const cols = keywordIds.map((id) => `${id},${b.keywords[id] ?? 0}`);
    return `${month},${b.total},${cols.join(",")}`;
  });

  const monthlyHeader =
    "month,total," + keywordIds.join(",") + "\n";
  const monthlyCsv = monthlyHeader + monthlyRows.join("\n") + "\n";

  /** Frame stats per period */
  const frameRows = [];
  for (const period of PERIODS) {
    const periodArticles = articles.filter((a) =>
      period.test(a.year),
    );
    const total = periodArticles.length;
    const counts = new Map();
    const monthCounts = new Map();

    for (const a of periodArticles) {
      counts.set(a.frame_id, (counts.get(a.frame_id) ?? 0) + 1);
      const key = `${a.frame_id}|${a.month}`;
      monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
    }

    for (const rule of FRAME_RULES) {
      const count = counts.get(rule.id) ?? 0;
      const share = total > 0 ? count / total : 0;
      let peakMonth = "";
      let peakCount = 0;
      for (const [key, c] of monthCounts) {
        const [fid, month] = key.split("|");
        if (fid !== rule.id) continue;
        if (c > peakCount) {
          peakCount = c;
          peakMonth = month;
        }
      }
      frameRows.push({
        frame_id: rule.id,
        frame_label: rule.label,
        period: period.id,
        count,
        share: share.toFixed(6),
        peak_month: peakMonth,
      });
    }
  }

  const frameHeader =
    "frame_id,frame_label,period,count,share,peak_month\n";
  const frameCsv =
    frameHeader +
    frameRows
      .map(
        (r) =>
          `${r.frame_id},${escapeCsv(r.frame_label)},${r.period},${r.count},${r.share},${r.peak_month}`,
      )
      .join("\n") +
    "\n";

  /** Language pairs per frame */
  /** @type {Map<string, Map<string, number>>} */
  const pairByFrame = new Map();
  for (const a of articles) {
    if (!pairByFrame.has(a.frame_id)) {
      pairByFrame.set(a.frame_id, new Map());
    }
    const map = pairByFrame.get(a.frame_id);
    const aiTerms = a.ai_terms.slice(0, 8);
    const workTerms = a.work_terms.slice(0, 8);
    for (const aiTerm of aiTerms) {
      for (const workTerm of workTerms) {
        if (aiTerm === workTerm) continue;
        const key = `${aiTerm}\0${workTerm}`;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    }
  }

  const pairRows = [];
  for (const rule of FRAME_RULES) {
    const frameCount = articles.filter((a) => a.frame_id === rule.id).length;
    const map = pairByFrame.get(rule.id) ?? new Map();
    const sorted = [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
    for (const [key, count] of sorted) {
      const [ai_term, work_term] = key.split("\0");
      pairRows.push({
        frame_id: rule.id,
        ai_term,
        work_term,
        count,
        share_of_frame:
          frameCount > 0 ? (count / frameCount).toFixed(6) : "0",
      });
    }
  }

  const pairHeader =
    "frame_id,ai_term,work_term,count,share_of_frame\n";
  const pairCsv =
    pairHeader +
    pairRows
      .map(
        (r) =>
          `${r.frame_id},${escapeCsv(r.ai_term)},${escapeCsv(r.work_term)},${r.count},${r.share_of_frame}`,
      )
      .join("\n") +
    "\n";

  /** Summary */
  const totalArticles = articles.length;
  const monthTotals = months.map((m) => ({
    month: m,
    total: monthBuckets.get(m).total,
  }));
  const peakMonthRow = monthTotals.reduce(
    (best, cur) => (cur.total > best.total ? cur : best),
    monthTotals[0],
  );

  const pre2023 = articles.filter((a) => a.year < 2023).length;
  const post2022 = articles.filter((a) => a.year >= 2023).length;
  const preAvgMonthly =
    months.filter((m) => m < "2023-01").length > 0
      ? pre2023 / months.filter((m) => m < "2023-01").length
      : 0;
  const postAvgMonthly =
    months.filter((m) => m >= "2023-01").length > 0
      ? post2022 / months.filter((m) => m >= "2023-01").length
      : 0;

  const keywordTotals = Object.fromEntries(
    KEYWORD_CHIPS.map((c) => [c.id, 0]),
  );
  for (const a of articles) {
    for (const kw of a.matched_keywords) {
      keywordTotals[kw] = (keywordTotals[kw] ?? 0) + 1;
    }
  }
  const topKeywordEntry = Object.entries(keywordTotals).sort(
    (a, b) => b[1] - a[1],
  )[0];
  const topKeywordChip = KEYWORD_CHIPS.find((c) => c.id === topKeywordEntry[0]);

  const sourceCounts = new Map();
  for (const a of articles) {
    const src = a.source_domain || a.source_name || "unknown";
    sourceCounts.set(src, (sourceCounts.get(src) ?? 0) + 1);
  }
  const topSource = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  const allFrameCounts = FRAME_RULES.map((rule) => ({
    frame_id: rule.id,
    frame_label: rule.label,
    count: articles.filter((a) => a.frame_id === rule.id).length,
  })).sort((a, b) => b.count - a.count);

  const summary = {
    total_articles: totalArticles,
    date_range: {
      start: articles.reduce(
        (min, a) => (a.publication_date < min ? a.publication_date : min),
        "9999",
      ),
      end: articles.reduce(
        (max, a) => (a.publication_date > max ? a.publication_date : max),
        "",
      ),
    },
    peak_month: peakMonthRow?.month ?? "",
    peak_month_count: peakMonthRow?.total ?? 0,
    pre_2023_count: pre2023,
    post_2022_count: post2022,
    post_2022_lift_ratio:
      preAvgMonthly > 0 ? postAvgMonthly / preAvgMonthly : null,
    top_keyword: {
      id: topKeywordEntry[0],
      label: topKeywordChip?.label ?? topKeywordEntry[0],
      count: topKeywordEntry[1],
      share: totalArticles > 0 ? topKeywordEntry[1] / totalArticles : 0,
    },
    top_source: {
      domain: topSource[0],
      count: topSource[1],
    },
    dominant_frame: {
      frame_id: allFrameCounts[0]?.frame_id,
      frame_label: allFrameCounts[0]?.frame_label,
      count: allFrameCounts[0]?.count,
      share:
        totalArticles > 0 ? allFrameCounts[0].count / totalArticles : 0,
    },
    months,
    frame_descriptions: Object.fromEntries(
      FRAME_RULES.map((r) => [r.id, r.description]),
    ),
  };

  await mkdir(outDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });

  const monthlyPath = path.join(outDir, "media_coverage_monthly.csv");
  const framePath = path.join(outDir, "media_frames.csv");
  const pairPath = path.join(outDir, "media_language_pairs.csv");
  const articlesPath = path.join(outDir, "media_articles.json");
  const summaryPath = path.join(outDir, "media_summary.json");

  await writeFile(monthlyPath, monthlyCsv);
  await writeFile(framePath, frameCsv);
  await writeFile(pairPath, pairCsv);
  await writeFile(articlesPath, JSON.stringify(articles, null, 0));
  await writeFile(summaryPath, JSON.stringify(summary, null, 2));

  await copyFile(monthlyPath, path.join(publicDir, "media_coverage_monthly.csv"));
  await copyFile(summaryPath, path.join(publicDir, "media_summary.json"));

  console.log(`Processed ${totalArticles} retained articles`);
  console.log(`Months: ${months[0]} → ${months[months.length - 1]} (${months.length})`);
  console.log(`Peak month: ${summary.peak_month} (${summary.peak_month_count} articles)`);
  console.log(`Dominant frame: ${summary.dominant_frame.frame_label}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
