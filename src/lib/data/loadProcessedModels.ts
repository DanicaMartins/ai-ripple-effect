import { readFile } from "node:fs/promises";
import path from "node:path";
import { csvParse } from "d3";
import {
  parseModelReleaseRows,
  type ModelReleaseDatum,
} from "@/lib/data/index";

export async function loadProcessedModels(): Promise<ModelReleaseDatum[]> {
  const filePath = path.join(
    process.cwd(),
    "data",
    "processed",
    "model_release_visualization.csv",
  );
  const csvText = await readFile(filePath, "utf-8");
  return parseModelReleaseRows(csvParse(csvText));
}

export {
  hydrateModels,
  serializeModels,
  type SerializedModelRelease,
} from "@/lib/data/serializedModels";
