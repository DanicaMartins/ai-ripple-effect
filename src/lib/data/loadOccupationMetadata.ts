import { readFile } from "node:fs/promises";
import path from "node:path";
import { csvParse } from "d3";

export type OccupationMetadata = {
  typicalJobTitles: string | null;
};

export type OccupationMetadataMap = Record<string, OccupationMetadata>;

export async function loadOccupationMetadata(): Promise<OccupationMetadataMap> {
  const examplesPath = path.join(
    process.cwd(),
    "Indeed Postings",
    "sector-job-title-examples.csv",
  );
  const aliasesPath = path.join(
    process.cwd(),
    "data",
    "occupation_job_title_aliases.json",
  );

  const [examplesText, aliasesText] = await Promise.all([
    readFile(examplesPath, "utf-8"),
    readFile(aliasesPath, "utf-8"),
  ]);

  const aliases = JSON.parse(aliasesText) as Record<string, string>;
  const examples = csvParse(examplesText);
  const bySector = new Map<string, string>();

  for (const row of examples) {
    const sector = row.sector?.trim();
    const titles = row.job_titles?.trim();
    if (sector && titles) bySector.set(sector, titles);
  }

  const map: OccupationMetadataMap = {};

  for (const [occupation, aliasSector] of Object.entries(aliases)) {
    const titles = bySector.get(aliasSector) ?? null;
    map[occupation] = { typicalJobTitles: titles };
  }

  for (const row of examples) {
    const sector = row.sector?.trim();
    const titles = row.job_titles?.trim();
    if (!sector || !titles) continue;
    if (!map[sector]) {
      map[sector] = { typicalJobTitles: titles };
    }
  }

  return map;
}

export function serializeOccupationMetadata(
  map: OccupationMetadataMap,
): OccupationMetadataMap {
  return map;
}
