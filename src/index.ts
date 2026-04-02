import { loadConfig, validateConfig } from "./config.js";
import { fetchLatestPapers } from "./services/fetchPapers.js";
import { filterRelevantScoredPapers, scorePapers } from "./services/filterPapers.js";
import { readState, writeState } from "./services/stateStore.js";
import { LlmClient } from "./clients/llmClient.js";
import { summarizeCandidates } from "./services/summarizePapers.js";
import { buildHtmlDigest, buildMarkdownDigest, writeDigestFiles } from "./services/digestBuilder.js";

async function main(): Promise<void> {
  const config = loadConfig();
  validateConfig(config);

  const state = await readState(config.stateFile);
  const fetched = await fetchLatestPapers(config.arxivQuery, config.arxivFetchLimit);
  const unseen = fetched.filter((paper: import("./types.js").Paper) => !state.sentPaperIds.includes(paper.id));

  console.log(`拉取到 ${fetched.length} 篇，未发送过 ${unseen.length} 篇。`);

  const scored = scorePapers(unseen);
  const filtered = filterRelevantScoredPapers(scored);

  console.log(`规则筛选后剩余 ${filtered.length} 篇。`);

  const llmClient = config.openAiApiKey ? new LlmClient(config.openAiApiKey, config.openAiModel) : null;
  const digests = await summarizeCandidates({
    scoredPapers: filtered,
    llmClient,
    maxPapersPerDay: config.maxPapersPerDay,
  });

  console.log(`最终入选 ${digests.length} 篇。`);

  const markdown = buildMarkdownDigest(digests, config.timezone);
  const html = buildHtmlDigest(digests, config.timezone);
  const files = await writeDigestFiles(config.outputDir, markdown, html);

  const now = new Date().toISOString();
  for (const digest of digests) {
    state.sentPaperIds.push(digest.paper.id);
    state.paperMeta[digest.paper.id] = {
      firstSeenAt: state.paperMeta[digest.paper.id]?.firstSeenAt ?? now,
      sentAt: now,
      title: digest.paper.title,
    };
  }
  state.lastRunAt = now;
  state.sentPaperIds = [...new Set(state.sentPaperIds)];
  await writeState(config.stateFile, state);

  console.log(`输出文件：${files.markdownPath}`);
  console.log(`输出文件：${files.htmlPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
