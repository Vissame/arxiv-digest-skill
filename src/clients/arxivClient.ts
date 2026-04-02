import { XMLParser } from "fast-xml-parser";
import type { Paper } from "../types.js";

function normalizeWhitespace(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function extractArxivIdFromIdUrl(idUrl: string): string {
  // e.g. http://arxiv.org/abs/2503.12345v1
  const m = idUrl.match(/arxiv\.org\/abs\/([^?#]+)/i);
  return m && m[1] ? m[1] : idUrl;
}

export async function fetchArxivPapers(params: {
  query: string;
  start?: number;
  maxResults: number;
}): Promise<Paper[]> {
  const start = params.start ?? 0;
  const url = new URL("https://export.arxiv.org/api/query");
  url.searchParams.set("search_query", params.query);
  url.searchParams.set("start", String(start));
  url.searchParams.set("max_results", String(params.maxResults));
  url.searchParams.set("sortBy", "submittedDate");
  url.searchParams.set("sortOrder", "descending");

  const res = await fetch(url, {
    headers: {
      "User-Agent": "daily-arxiv-email-agent/1.0 (mailto:unknown)",
      Accept: "application/atom+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`arXiv API 请求失败：${res.status} ${res.statusText} ${text}`);
  }

  const xml = await res.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: true,
  });

  const parsed = parser.parse(xml) as any;
  const feed = parsed?.feed;
  const entries = feed?.entry
    ? Array.isArray(feed.entry)
      ? feed.entry
      : [feed.entry]
    : [];

  const papers: Paper[] = [];

  for (const e of entries) {
    const idUrl = String(e.id ?? "");
    const title = normalizeWhitespace(String(e.title ?? ""));
    const summary = normalizeWhitespace(String(e.summary ?? ""));
    const published = String(e.published ?? "");
    const updated = String(e.updated ?? "");

    const authors = e.author
      ? (Array.isArray(e.author) ? e.author : [e.author]).map((a: any) => normalizeWhitespace(String(a.name ?? ""))).filter(Boolean)
      : [];

    const categories = e.category
      ? (Array.isArray(e.category) ? e.category : [e.category]).map((c: any) => String(c["@_term"] ?? "")).filter(Boolean)
      : [];

    const links = e.link ? (Array.isArray(e.link) ? e.link : [e.link]) : [];
    let absUrl = idUrl;
    let pdfUrl = "";
    for (const l of links) {
      const href = String(l["@_href"] ?? "");
      const titleAttr = String(l["@_title"] ?? "");
      const typeAttr = String(l["@_type"] ?? "");
      const relAttr = String(l["@_rel"] ?? "");
      if (relAttr === "alternate" && href) absUrl = href;
      if ((titleAttr === "pdf" || typeAttr === "application/pdf") && href) pdfUrl = href;
    }
    if (!pdfUrl) {
      const arxivId = extractArxivIdFromIdUrl(idUrl);
      pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
    }

    papers.push({
      id: idUrl,
      arxivId: extractArxivIdFromIdUrl(idUrl),
      title,
      summary,
      authors,
      categories,
      published,
      updated,
      absUrl,
      pdfUrl,
    });
  }

  return papers;
}
