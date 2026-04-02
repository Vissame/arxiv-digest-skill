import OpenAI from "openai";
import type { LlmFilterResult, Paper, PaperDigest } from "../types.js";
import { FILTER_PROMPT } from "../prompts/filter.js";
import { SUMMARY_PROMPT } from "../prompts/summarize.js";

function extractJson(text: string): string {
  const trimmed = text.trim();
  const codeBlock = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return codeBlock && codeBlock[1] ? codeBlock[1].trim() : trimmed;
}

export class LlmClient {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  async filterPaper(paper: Paper): Promise<LlmFilterResult> {
    const response = await this.client.responses.create({
      model: this.model,
      input: [
        { role: "system", content: FILTER_PROMPT },
        {
          role: "user",
          content: `Title: ${paper.title}\nCategories: ${paper.categories.join(", ")}\nAbstract: ${paper.summary}`,
        },
      ],
      temperature: 0.1,
    });

    const text = response.output_text || "";
    const parsed = JSON.parse(extractJson(text)) as LlmFilterResult;
    return {
      isRelevant: Boolean(parsed.isRelevant),
      score: Number(parsed.score) || 0,
      reason: String(parsed.reason || ""),
      topicTags: Array.isArray(parsed.topicTags) ? parsed.topicTags.map(String) : [],
    };
  }

  async summarizePaper(paper: Paper): Promise<Pick<PaperDigest, "oneSentence" | "problem" | "method" | "relevance" | "worthFollowing">> {
    const response = await this.client.responses.create({
      model: this.model,
      input: [
        { role: "system", content: SUMMARY_PROMPT },
        {
          role: "user",
          content: `Title: ${paper.title}\nCategories: ${paper.categories.join(", ")}\nPublished: ${paper.published}\nAbstract: ${paper.summary}`,
        },
      ],
      temperature: 0.2,
    });

    const text = response.output_text || "";
    const parsed = JSON.parse(extractJson(text)) as Record<string, unknown>;
    return {
      oneSentence: String(parsed.oneSentence || ""),
      problem: String(parsed.problem || ""),
      method: String(parsed.method || ""),
      relevance: String(parsed.relevance || ""),
      worthFollowing: String(parsed.worthFollowing || ""),
    };
  }
}
