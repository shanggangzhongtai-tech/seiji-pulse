export type DomainKey =
  | "japan-politics"
  | "world-governance"
  | "economy-trade"
  | "security"
  | "daily-life"
  | "tech-energy";

export type TopicRegion = "国内" | "国内×国際" | "国際";

export interface DigestTopic {
  id: string;
  domain: DomainKey;
  region: TopicRegion;
  title: string;
  summary: string;
  structurePoint: string;
  lifeImpact: string;
  impactLevel: 1 | 2 | 3;
  relatedNodeIds: string[];
  relatedStoryId?: string;
  keyTerms: string[];
  sources?: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  reading?: string;
  domain: DomainKey;
  shortDef: string;
  detail: string;
  addedDate: string;
}

export interface DailyDigest {
  date: string; // YYYY-MM-DD (JST)
  headline: string;
  readMinutes: number;
  generatedBy: "seed" | "ai-gateway";
  updatedAt: string;
  topics: DigestTopic[];
  extraTopics?: DigestTopic[];
  wordOfTheDay: GlossaryTerm;
}

export interface GraphNode {
  id: string;
  label: string;
  domain: DomainKey;
  region: "国内" | "国際" | "生活・市場";
  summary: string;
  mechanism: string;
  x: number; // 0..1000 SVG canvas coordinates
  y: number; // 0..560 SVG canvas coordinates
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  strength: "strong" | "medium";
  explanation: string;
}

export interface StoryStep {
  phase: "過去・背景" | "いま（直近）" | "今後の予定";
  dateLabel: string;
  title: string;
  detail: string;
}

export interface Storyline {
  id: string;
  title: string;
  scope: "国内" | "国際" | "国内×国際";
  domains: DomainKey[];
  summary: string;
  steps: StoryStep[];
  relatedNodeIds: string[];
}

export interface FoundationCard {
  id: string;
  category: "日本政治の型" | "世界行政の型" | "読み解く3視点";
  title: string;
  oneLiner: string;
  bullets: string[];
}

export interface AppDataPayload {
  digests: DailyDigest[];
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  storylines: Storyline[];
  glossary: GlossaryTerm[];
  foundations: FoundationCard[];
  aiAvailable?: boolean;
  lastSyncedAt?: string;
}

export type AiQualityMode = "pro" | "flash";

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestedTerms?: { term: string; shortDef: string; domain: DomainKey }[];
  groundingSources?: GroundingSource[];
  modelUsed?: string;
  usedWebSearch?: boolean;
}

export interface ChatContextTarget {
  type: "topic" | "node" | "story" | "term" | "general";
  title: string;
  detail: string;
}

export interface UserProgress {
  readTopicIds: string[];
  masteredTermIds: string[];
  customTerms: GlossaryTerm[];
  activeDates: string[]; // YYYY-MM-DD
  notesByTopic: Record<string, string>;
  completedLessonIds: string[];
  solvedQuizIds: string[];
}

export interface StudyLesson {
  id: string;
  chapter: "日本政治の基本" | "世界行政の基本";
  stepNumber: number;
  title: string;
  readMinutes: number;
  analogyTitle: string;
  analogyBody: string;
  keyPoints: string[];
  newsConnection: string;
  relatedNodeIds: string[];
}

export interface HistoryMilestone {
  id: string;
  year: string;
  eraTag: "戦後秩序の誕生" | "日本の成長と変化" | "グローバル化" | "現代の転換点";
  region: "国内" | "国際" | "国内×国際";
  title: string;
  whatHappened: string;
  whyItMattersNow: string;
  relatedNodeIds: string[];
}

export interface StudyQuizQuestion {
  id: string;
  category: "日本政治" | "世界行政" | "現代史";
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}
