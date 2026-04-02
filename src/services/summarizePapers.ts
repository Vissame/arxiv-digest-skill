import type { LlmFilterResult, PaperDigest, PaperScore } from "../types.js";
import { LlmClient } from "../clients/llmClient.js";

function truncate(text: string, max = 160): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export async function summarizeCandidates(params: {
  scoredPapers: PaperScore[];
  llmClient: LlmClient | null;
  maxPapersPerDay: number;
}): Promise<PaperDigest[]> {
  const digests: PaperDigest[] = [];

  for (const item of params.scoredPapers) {
    if (digests.length >= params.maxPapersPerDay) break;

    const paper = item.paper;
    let llmFilter: LlmFilterResult | null = null;

    if (params.llmClient) {
      try {
        llmFilter = await params.llmClient.filterPaper(paper);
      } catch (error) {
        console.warn("LLM 精筛失败，回退到规则筛选：", paper.arxivId, error);
      }
    }

    if (llmFilter && !llmFilter.isRelevant) {
      continue;
    }

    const relevanceScore = llmFilter ? llmFilter.score : Math.min(100, item.score * 4);
    const filterReason = llmFilter?.reason ?? `命中关键词：${item.matchedKeywords.join(", ") || "无"}`;
    const topicTags = llmFilter?.topicTags ?? item.matchedKeywords.slice(0, 4);

    let summary = {
      oneSentence: truncate(paper.summary, 80),
      problem: truncate(paper.summary, 120),
      method: "摘要未说明。",
      relevance: item.matchedKeywords.length > 0 ? `与多智能体相关，命中关键词：${item.matchedKeywords.join(", ")}` : "与多智能体可能相关，但需要人工复核。",
      worthFollowing: relevanceScore >= 75 ? "值得持续跟进。" : "可加入观察列表。",
    };

    if (params.llmClient) {
      try {
        summary = await params.llmClient.summarizePaper(paper);
      } catch (error) {
        console.warn("LLM 摘要失败，使用回退摘要：", paper.arxivId, error);
      }
    }

    digests.push({
      paper,
      relevanceScore,
      matchedKeywords: item.matchedKeywords,
      filterReason,
      topicTags,
      ...summary,
    });
  }

  return digests.sort((a, b) => b.relevanceScore - a.relevanceScore);
}
