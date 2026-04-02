import type { Paper } from "../types.js";
import { fetchArxivPapers } from "../clients/arxivClient.js";

export async function fetchLatestPapers(query: string, limit: number): Promise<Paper[]> {
  return fetchArxivPapers({
    query,
    maxResults: limit,
  });
}
