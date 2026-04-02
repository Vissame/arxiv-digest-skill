import fs from "node:fs/promises";
import path from "node:path";
import type { PaperDigest } from "../types.js";
import { formatHumanDate, formatIsoDate } from "../utils/date.js";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildMarkdownDigest(digests: PaperDigest[], timeZone: string): string {
  const generatedAt = formatHumanDate(new Date(), timeZone);
  const lines: string[] = [
    `# Multi-Agent arXiv Digest`,
    ``,
    `生成时间：${generatedAt}`,
    `入选论文数：${digests.length}`,
    ``,
  ];

  if (digests.length === 0) {
    lines.push("今天没有筛到高相关的新论文。", "");
    return lines.join("\n");
  }

  digests.forEach((digest, index) => {
    lines.push(
      `## ${index + 1}. ${digest.paper.title}`,
      `- arXiv: ${digest.paper.arxivId}`,
      `- 分类: ${digest.paper.categories.join(", ") || "未标注"}`,
      `- 发布时间: ${digest.paper.published}`,
      `- 相关性分数: ${digest.relevanceScore}`,
      `- 链接: ${digest.paper.absUrl}`,
      `- 一句话: ${digest.oneSentence}`,
      `- 研究问题: ${digest.problem}`,
      `- 方法要点: ${digest.method}`,
      `- 相关性说明: ${digest.relevance}`,
      `- 推荐结论: ${digest.worthFollowing}`,
      `- 筛选理由: ${digest.filterReason}`,
      `- Tags: ${digest.topicTags.join(", ") || "无"}`,
      ``
    );
  });

  return lines.join("\n");
}

export function buildHtmlDigest(digests: PaperDigest[], timeZone: string): string {
  const generatedAt = formatHumanDate(new Date(), timeZone);
  const sections = digests.map((digest, index) => `
    <section style="margin-bottom:24px;padding:16px;border:1px solid #e5e7eb;border-radius:12px;">
      <h2 style="margin:0 0 12px 0;font-size:18px;">${index + 1}. ${escapeHtml(digest.paper.title)}</h2>
      <ul style="padding-left:18px;line-height:1.7;">
        <li><strong>arXiv</strong>: ${escapeHtml(digest.paper.arxivId)}</li>
        <li><strong>分类</strong>: ${escapeHtml(digest.paper.categories.join(", ") || "未标注")}</li>
        <li><strong>发布时间</strong>: ${escapeHtml(digest.paper.published)}</li>
        <li><strong>相关性分数</strong>: ${digest.relevanceScore}</li>
        <li><strong>链接</strong>: <a href="${escapeHtml(digest.paper.absUrl)}">${escapeHtml(digest.paper.absUrl)}</a></li>
        <li><strong>一句话</strong>: ${escapeHtml(digest.oneSentence)}</li>
        <li><strong>研究问题</strong>: ${escapeHtml(digest.problem)}</li>
        <li><strong>方法要点</strong>: ${escapeHtml(digest.method)}</li>
        <li><strong>相关性说明</strong>: ${escapeHtml(digest.relevance)}</li>
        <li><strong>推荐结论</strong>: ${escapeHtml(digest.worthFollowing)}</li>
        <li><strong>筛选理由</strong>: ${escapeHtml(digest.filterReason)}</li>
        <li><strong>Tags</strong>: ${escapeHtml(digest.topicTags.join(", ") || "无")}</li>
      </ul>
    </section>
  `).join("\n");

  const empty = `<p>今天没有筛到高相关的新论文。</p>`;

  return `<!doctype html>
<html lang="zh-CN">
  <body style="font-family:Arial,Helvetica,sans-serif;max-width:960px;margin:0 auto;padding:24px;color:#111827;">
    <h1 style="margin-bottom:8px;">Multi-Agent arXiv Digest</h1>
    <p style="color:#4b5563;">生成时间：${escapeHtml(generatedAt)} | 入选论文数：${digests.length}</p>
    ${digests.length > 0 ? sections : empty}
  </body>
</html>`;
}

export async function writeDigestFiles(outputDir: string, markdown: string, html: string): Promise<{ markdownPath: string; htmlPath: string; filename: string; }> {
  const date = formatIsoDate(new Date());
  await fs.mkdir(outputDir, { recursive: true });
  const markdownPath = path.join(outputDir, `${date}.md`);
  const htmlPath = path.join(outputDir, `${date}.html`);
  await fs.writeFile(markdownPath, markdown, "utf8");
  await fs.writeFile(htmlPath, html, "utf8");
  return {
    markdownPath,
    htmlPath,
    filename: `${date}.md`,
  };
}
