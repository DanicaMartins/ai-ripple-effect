/**
 * Process Indeed job postings CSV into frontend-ready trends + heatmap files.
 * Run: npm run process:jobs
 */
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { csvParse } from "d3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const CATEGORY_LABELS = {
  knowledge: "Knowledge work",
  care: "Care & service",
  tech: "Tech & Engineering",
};

function monthKey(dateStr) {
  return dateStr.slice(0, 7);
}

async function main() {
  const mappingPath = path.join(ROOT, "data", "occupation_categories.json");
  const rawPath = path.join(
    ROOT,
    "Indeed Postings",
    "job_postings_by_sector_US.csv",
  );
  const outDir = path.join(ROOT, "data", "processed");
  const publicDir = path.join(ROOT, "public", "data");

  const mapping = JSON.parse(await readFile(mappingPath, "utf-8"));
  const occupationToCategory = new Map();
  for (const [id, occupations] of Object.entries(mapping)) {
    for (const occ of occupations) {
      occupationToCategory.set(occ, id);
    }
  }

  const csvText = await readFile(rawPath, "utf-8");
  const rows = csvParse(csvText);

  const seenOccupations = new Set();
  /** @type {Map<string, Map<string, { sum: number, count: number }>>} */
  const occMonthBuckets = new Map();

  for (const row of rows) {
    if (row.jobcountry !== "US" || row.variable !== "total postings") continue;

    const occupation = row.display_name?.trim();
    if (!occupation) continue;

    seenOccupations.add(occupation);
    const categoryId = occupationToCategory.get(occupation);
    if (!categoryId) {
      console.error(`Unmapped occupation: "${occupation}"`);
      process.exit(1);
    }

    const index = Number(row.indeed_job_postings_index);
    if (Number.isNaN(index)) continue;

    const month = monthKey(row.date);
    if (!occMonthBuckets.has(occupation)) {
      occMonthBuckets.set(occupation, new Map());
    }
    const monthMap = occMonthBuckets.get(occupation);
    const bucket = monthMap.get(month) ?? { sum: 0, count: 0 };
    bucket.sum += index;
    bucket.count += 1;
    monthMap.set(month, bucket);
  }

  for (const occ of seenOccupations) {
    if (!occupationToCategory.has(occ)) {
      console.error(`Unmapped occupation in dataset: "${occ}"`);
      process.exit(1);
    }
  }

  const mappedCount = [
    ...mapping.knowledge,
    ...mapping.care,
    ...mapping.tech,
  ].length;
  if (mappedCount !== seenOccupations.size) {
    const extra = [...occupationToCategory.keys()].filter(
      (o) => !seenOccupations.has(o),
    );
    if (extra.length) {
      console.warn("Mapping includes occupations not in CSV:", extra);
    }
  }

  /** @type {Map<string, Map<string, number>>} */
  const heatmapByCatOccMonth = new Map();

  for (const [occupation, monthMap] of occMonthBuckets) {
    const categoryId = occupationToCategory.get(occupation);
    const label = CATEGORY_LABELS[categoryId];

    for (const [month, { sum, count }] of monthMap) {
      const postingIndex = sum / count;
      const key = `${label}|${occupation}|${month}`;
      heatmapByCatOccMonth.set(key, postingIndex);

      if (!heatmapByCatOccMonth.has(`__rows__${label}|${occupation}`)) {
        heatmapByCatOccMonth.set(`__rows__${label}|${occupation}`, 1);
      }
    }
  }

  const heatmapRows = [];
  for (const [occupation, monthMap] of occMonthBuckets) {
    const categoryId = occupationToCategory.get(occupation);
    const category = CATEGORY_LABELS[categoryId];
    for (const [month, { sum, count }] of monthMap) {
      heatmapRows.push({
        month,
        category,
        occupation,
        posting_index: (sum / count).toFixed(2),
      });
    }
  }
  heatmapRows.sort((a, b) =>
    a.category.localeCompare(b.category) ||
    a.occupation.localeCompare(b.occupation) ||
    a.month.localeCompare(b.month),
  );

  /** @type {Map<string, Map<string, number[]>>} */
  const categoryMonthValues = new Map();
  for (const [occupation, monthMap] of occMonthBuckets) {
    const categoryId = occupationToCategory.get(occupation);
    const category = CATEGORY_LABELS[categoryId];
    if (!categoryMonthValues.has(category)) {
      categoryMonthValues.set(category, new Map());
    }
    const catMonths = categoryMonthValues.get(category);
    for (const [month, { sum, count }] of monthMap) {
      const val = sum / count;
      if (!catMonths.has(month)) catMonths.set(month, []);
      catMonths.get(month).push(val);
    }
  }

  const trendRows = [];
  for (const [category, monthMap] of categoryMonthValues) {
    for (const [month, values] of monthMap) {
      const mean =
        values.reduce((a, b) => a + b, 0) / values.length;
      trendRows.push({
        month,
        category,
        posting_index: mean.toFixed(2),
      });
    }
  }
  trendRows.sort(
    (a, b) =>
      a.category.localeCompare(b.category) || a.month.localeCompare(b.month),
  );

  await mkdir(outDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });

  const trendsHeader = "month,category,posting_index\n";
  const trendsBody = trendRows
    .map((r) => `${r.month},${r.category},${r.posting_index}`)
    .join("\n");
  const heatmapHeader = "month,category,occupation,posting_index\n";
  const heatmapBody = heatmapRows
    .map(
      (r) =>
        `${r.month},${escapeCsv(r.category)},${escapeCsv(r.occupation)},${r.posting_index}`,
    )
    .join("\n");

  const trendsPath = path.join(outDir, "job_posting_trends.csv");
  const heatmapPath = path.join(outDir, "job_posting_heatmap.csv");

  await writeFile(trendsPath, trendsHeader + trendsBody + "\n");
  await writeFile(heatmapPath, heatmapHeader + heatmapBody + "\n");

  await copyFile(trendsPath, path.join(publicDir, "job_posting_trends.csv"));
  await copyFile(heatmapPath, path.join(publicDir, "job_posting_heatmap.csv"));

  console.log(`Wrote ${trendRows.length} trend rows, ${heatmapRows.length} heatmap rows`);
  console.log(`Occupations: ${seenOccupations.size}`);
  const months = [...new Set(trendRows.map((r) => r.month))].sort();
  console.log(`Months: ${months[0]} → ${months[months.length - 1]} (${months.length} total)`);
}

function escapeCsv(value) {
  if (value.includes(",") || value.includes('"')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
