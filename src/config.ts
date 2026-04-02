import path from "node:path";
import dotenv from "dotenv";
import type { AppConfig } from "./types.js";

dotenv.config();

const DEFAULT_QUERY = [
  '(cat:cs.AI OR cat:cs.CL OR cat:cs.LG)',
  'AND',
  '(',
  'all:"multi-agent" OR all:"multi agent" OR all:"llm agents" OR all:"agent collaboration" OR all:"agent communication" OR all:"role assignment" OR all:"agentic workflow"',
  ')',
].join(" ");

function parseNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(): AppConfig {
  return {
    openAiApiKey: process.env.OPENAI_API_KEY ?? null,
    openAiModel: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    gmailUser: null,
    gmailAppPassword: null,
    mailFrom: null,
    mailTo: null,
    arxivQuery: process.env.ARXIV_QUERY?.trim() || DEFAULT_QUERY,
    maxPapersPerDay: parseNumber(process.env.MAX_PAPERS_PER_DAY, 15),
    arxivFetchLimit: parseNumber(process.env.ARXIV_FETCH_LIMIT, 60),
    dryRun: false,
    timezone: process.env.TIMEZONE ?? "Asia/Shanghai",
    stateFile: path.resolve(process.cwd(), process.env.STATE_FILE ?? "data/state.json"),
    outputDir: path.resolve(process.cwd(), process.env.OUTPUT_DIR ?? "output"),
  };
}

export function validateConfig(config: AppConfig): void {
  if (!config.outputDir) {
    throw new Error("缺少 OUTPUT_DIR。");
  }
}
