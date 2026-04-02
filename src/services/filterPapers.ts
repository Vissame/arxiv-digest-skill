import type { Paper, PaperScore } from "../types.js";

const POSITIVE_KEYWORDS = [
  "multi-agent",
  "multi agent",
  "llm agents",
  "agent collaboration",
  "agent communication",
  "coordination",
  "role assignment",
  "agentic workflow",
  "society of agents",
  "collaborative agents",
  "multi-agent systems",
];

const NEGATIVE_KEYWORDS = [
  "traffic control",
  "vehicular",
  "swarm robotics",
  "robot swarm",
  "game theoretic",
  "mean field",
  "wireless network",
];

function countHits(text: string, keyword: string): number {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = text.match(new RegExp(escaped, "gi"));
  return matches ? matches.length : 0;
}

export function scorePapers(papers: Paper[]): PaperScore[] {
  return papers.map((paper) => {
    const title = paper.title.toLowerCase();
    const summary = paper.summary.toLowerCase();
    let score = 0;
    const matchedKeywords = new Set<string>();

    for (const keyword of POSITIVE_KEYWORDS) {
      const titleHits = countHits(title, keyword);
      const summaryHits = countHits(summary, keyword);
      if (titleHits > 0 || summaryHits > 0) {
        matchedKeywords.add(keyword);
        score += titleHits * 12 + summaryHits * 5;
      }
    }

    for (const keyword of NEGATIVE_KEYWORDS) {
      const penalty = countHits(`${title} ${summary}`, keyword);
      if (penalty > 0) {
        score -= penalty * 8;
      }
    }

    if (paper.categories.some((c: string) => ["cs.AI", "cs.CL", "cs.LG"].includes(c))) {
      score += 5;
    }

    return {
      paper,
      score,
      matchedKeywords: [...matchedKeywords],
    };
  });
}

export function filterRelevantScoredPapers(scored: PaperScore[]): PaperScore[] {
  return scored
    .filter((item) => item.score >= 8)
    .sort((a, b) => b.score - a.score || b.paper.published.localeCompare(a.paper.published));
}
