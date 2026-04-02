import fs from "node:fs/promises";
import path from "node:path";
import type { StateFile } from "../types.js";

const EMPTY_STATE: StateFile = {
  lastRunAt: null,
  sentPaperIds: [],
  paperMeta: {},
};

export async function readState(filePath: string): Promise<StateFile> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<StateFile>;
    return {
      lastRunAt: parsed.lastRunAt ?? null,
      sentPaperIds: Array.isArray(parsed.sentPaperIds) ? parsed.sentPaperIds.map(String) : [],
      paperMeta: parsed.paperMeta ?? {},
    };
  } catch (error: any) {
    if (error?.code === "ENOENT") {
      return EMPTY_STATE;
    }
    throw error;
  }
}

export async function writeState(filePath: string, state: StateFile): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(state, null, 2), "utf8");
}
