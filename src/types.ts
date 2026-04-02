export type Paper = {
  id: string;
  arxivId: string;
  title: string;
  summary: string;
  authors: string[];
  categories: string[];
  published: string;
  updated: string;
  absUrl: string;
  pdfUrl: string;
};

export type PaperScore = {
  paper: Paper;
  score: number;
  matchedKeywords: string[];
};

export type LlmFilterResult = {
  isRelevant: boolean;
  score: number;
  reason: string;
  topicTags: string[];
};

export type PaperDigest = {
  paper: Paper;
  relevanceScore: number;
  matchedKeywords: string[];
  filterReason: string;
  topicTags: string[];
  oneSentence: string;
  problem: string;
  method: string;
  relevance: string;
  worthFollowing: string;
};

export type StateFile = {
  lastRunAt: string | null;
  sentPaperIds: string[];
  paperMeta: Record<string, {
    firstSeenAt: string;
    sentAt: string;
    title: string;
  }>;
};

export type AppConfig = {
  openAiApiKey: string | null;
  openAiModel: string;
  gmailUser: string | null;
  gmailAppPassword: string | null;
  mailFrom: string | null;
  mailTo: string | null;
  arxivQuery: string;
  maxPapersPerDay: number;
  arxivFetchLimit: number;
  dryRun: boolean;
  timezone: string;
  stateFile: string;
  outputDir: string;
};
