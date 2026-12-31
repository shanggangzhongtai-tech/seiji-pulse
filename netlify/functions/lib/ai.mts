import { GoogleGenAI } from "@google/genai";
import type { AppDataPayload, DailyDigest, DomainKey, GlossaryTerm } from "../../../src/types";

declare const Netlify: {
  env: {
    get(key: string): string | undefined;
  };
};

const FALLBACK_FLASH_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash",
];

const FALLBACK_PRO_MODELS = [
  "gemini-3.5-pro",
  "gemini-3.1-pro-preview",
  "gemini-3-pro-preview",
  "gemini-2.5-pro",
  ...FALLBACK_FLASH_MODELS,
];

const cachedModelByTier: Partial<Record<"pro" | "flash", string>> = {};

export function isAiGatewayAvailable(): boolean {
  try {
    return Boolean(
      Netlify?.env?.get("GOOGLE_GEMINI_BASE_URL") ||
        Netlify?.env?.get("GEMINI_API_KEY") ||
        process.env.GOOGLE_GEMINI_BASE_URL ||
        process.env.GEMINI_API_KEY
    );
  } catch {
    return Boolean(process.env.GOOGLE_GEMINI_BASE_URL || process.env.GEMINI_API_KEY);
  }
}

export async function resolveGeminiModel(tier: "pro" | "flash" = "flash"): Promise<string> {
  if (cachedModelByTier[tier]) return cachedModelByTier[tier]!;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("https://api.netlify.com/api/v1/ai-gateway/providers/detailed", {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      const providers = (data.providers ?? data) as Record<string, { models?: Array<string | { id?: string }> }>;
      for (const [key, val] of Object.entries(providers)) {
        if (key.toLowerCase().includes("gemini") || key.toLowerCase().includes("google")) {
          const models = Array.isArray(val?.models) ? val.models : [];
          const ids = models
            .map((m) => (typeof m === "string" ? m : m?.id ?? ""))
            .filter((id) => id.includes(tier) && !id.includes("image") && !id.includes("audio"));
          if (ids.length > 0) {
            cachedModelByTier[tier] = ids[0];
            return ids[0];
          }
        }
      }
    }
  } catch {
    // Use fallback model list
  }
  return tier === "pro" ? FALLBACK_PRO_MODELS[0] : FALLBACK_FLASH_MODELS[0];
}

export async function generateWithGemini(
  prompt: string,
  jsonMode = false,
  tier: "pro" | "flash" = "flash"
): Promise<{ text: string; model: string }> {
  const ai = new GoogleGenAI({});
  const primary = await resolveGeminiModel(tier);
  const fallbacks = tier === "pro" ? FALLBACK_PRO_MODELS : FALLBACK_FLASH_MODELS;
  const candidates = [primary, ...fallbacks.filter((m) => m !== primary)];

  let lastErr: unknown;
  for (const model of candidates) {
    try {
      const result = await ai.models.generateContent({
        model,
        contents: prompt,
        config: jsonMode ? { responseMimeType: "application/json" } : undefined,
      });
      const text = result.text?.trim() ?? "";
      if (text) {
        cachedModelByTier[tier] = model;
        return { text, model };
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error("Geminiモデルの呼び出しに失敗しました。");
}

interface RssItem {
  title: string;
  source: string;
  pubDate: string;
}

const RSS_FEEDS: Array<{ label: string; url: string }> = [
  { label: "NHK政治", url: "https://www3.nhk.or.jp/rss/news/cat4.xml" },
  { label: "NHK国際", url: "https://www3.nhk.or.jp/rss/news/cat6.xml" },
  { label: "NHK経済", url: "https://www3.nhk.or.jp/rss/news/cat5.xml" },
  {
    label: "GoogleNews政治",
    url: "https://news.google.com/rss/search?q=%E6%97%A5%E6%9C%AC+%E6%94%BF%E6%B2%BB+%E5%9B%BD%E4%BC%9A+%E6%94%BF%E7%AD%96&hl=ja&gl=JP&ceid=JP:ja",
  },
  {
    label: "GoogleNews国際",
    url: "https://news.google.com/rss/search?q=%E5%9B%BD%E9%80%A3+OR+G7+OR+EU+OR+%E9%96%A2%E7%A8%8E+%E5%A4%96%E4%BA%A4&hl=ja&gl=JP&ceid=JP:ja",
  },
];

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export async function fetchLatestRssHeadlines(): Promise<RssItem[]> {
  const results = await Promise.all(
    RSS_FEEDS.map(async (feed) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4500);
        const res = await fetch(feed.url, {
          signal: controller.signal,
          headers: { "User-Agent": "SeijiPulse/1.0" },
        });
        clearTimeout(timer);
        if (!res.ok) return [];
        const xml = await res.text();
        const items: RssItem[] = [];
        const matches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);
        for (const m of matches) {
          if (items.length >= 6) break;
          const block = m[1];
          const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
          const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
          if (titleMatch) {
            items.push({
              title: decodeXmlEntities(titleMatch[1]),
              source: feed.label,
              pubDate: dateMatch ? decodeXmlEntities(dateMatch[1]) : "",
            });
          }
        }
        return items;
      } catch {
        return [];
      }
    })
  );
  return results.flat().slice(0, 24);
}

export function getTodayJst(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export async function generateDailyDigestWithAI(
  existingData: AppDataPayload
): Promise<{ digest: DailyDigest; newGlossary: GlossaryTerm[] }> {
  const today = getTodayJst();
  const headlines = await fetchLatestRssHeadlines();
  const nodeCatalog = existingData.graph.nodes.map((n) => `${n.id}: ${n.label}`).join("\n");
  const storyCatalog = existingData.storylines.map((s) => `${s.id}: ${s.title}`).join("\n");
  const recentTitles = existingData.digests
    .slice(0, 2)
    .flatMap((d) => d.topics.map((t) => t.title))
    .join(" / ");

  const headlineText =
    headlines.length > 0
      ? headlines.map((h) => `- [${h.source}] ${h.title}`).join("\n")
      : "（RSS取得が空のため、直近の日本政治・世界行政の重要構造テーマを整理してください）";

  const prompt = `あなたは忙しい社会人のための「1分で分かる日本政治・世界行政ナビ」の編集長です。
今日の日付（日本時間）: ${today}

最新のニュース見出し一覧:
${headlineText}

直近で既に取り上げた話題（重複を避け、進展があれば続報として扱ってください）:
${recentTitles}

既存の相関図ノードID一覧（relatedNodeIdsには必ずこの中から2〜4個選ぶこと）:
${nodeCatalog}

既存のストーリーID一覧（relatedStoryIdには最も近いものを選ぶこと）:
${storyCatalog}

以下の厳密なJSON形式のみを出力してください（マークダウンや説明文は一切不要）:
{
  "headline": "今日の全体を一言で表す35文字以内の見出し",
  "topics": [
    {
      "domain": "japan-politics | world-governance | economy-trade | security | daily-life | tech-energy",
      "region": "国内 | 国際 | 国内×国際",
      "title": "30〜42文字の分かりやすい見出し",
      "summary": "何が起きたかを2〜3文（110〜160文字）で平易に要約",
      "structurePoint": "背景・政治や国際機関の仕組みとのつながり（90〜130文字）",
      "lifeImpact": "私たちの生活・物価・仕事への影響（60〜100文字）",
      "impactLevel": 3,
      "relatedNodeIds": ["jp-budget", "life-prices"],
      "relatedStoryId": "story-jp-fiscal",
      "keyTerms": ["用語1", "用語2"],
      "sources": ["NHK政治"]
    }
  ],
  "wordOfTheDay": {
    "term": "今日の1語（政治・行政・国際経済の重要用語）",
    "reading": "ひらがな・カタカナ読み",
    "domain": "japan-politics | world-governance | economy-trade | security | daily-life | tech-energy",
    "shortDef": "35文字以内の一言定義",
    "detail": "初心者でも30秒で理解できる具体例付きの解説（100〜140文字）"
  }
}

条件:
- topicsは必ず3件（日本政治1〜2件、世界行政・国際情勢1〜2件）。
- 見出し一覧にある事実に基づき、憶測で架空の事件を作らないこと。`;

  const { text } = await generateWithGemini(prompt, true);
  const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleaned) as {
    headline: string;
    topics: Array<{
      domain: DomainKey;
      region: "国内" | "国際" | "国内×国際";
      title: string;
      summary: string;
      structurePoint: string;
      lifeImpact: string;
      impactLevel?: number;
      relatedNodeIds?: string[];
      relatedStoryId?: string;
      keyTerms?: string[];
      sources?: string[];
    }>;
    wordOfTheDay: {
      term: string;
      reading?: string;
      domain: DomainKey;
      shortDef: string;
      detail: string;
    };
  };

  const validNodeIds = new Set(existingData.graph.nodes.map((n) => n.id));
  const validDomains = new Set<DomainKey>([
    "japan-politics",
    "world-governance",
    "economy-trade",
    "security",
    "daily-life",
    "tech-energy",
  ]);

  const wordTerm: GlossaryTerm = {
    id: `term-${today}-${Math.random().toString(36).slice(2, 6)}`,
    term: parsed.wordOfTheDay.term,
    reading: parsed.wordOfTheDay.reading,
    domain: validDomains.has(parsed.wordOfTheDay.domain) ? parsed.wordOfTheDay.domain : "japan-politics",
    shortDef: parsed.wordOfTheDay.shortDef,
    detail: parsed.wordOfTheDay.detail,
    addedDate: today,
  };

  const digest: DailyDigest = {
    date: today,
    headline: parsed.headline,
    readMinutes: 2,
    generatedBy: "ai-gateway",
    updatedAt: new Date().toISOString(),
    topics: (parsed.topics ?? []).slice(0, 3).map((t, idx) => ({
      id: `${today}-ai-${idx + 1}`,
      domain: validDomains.has(t.domain) ? t.domain : "japan-politics",
      region: t.region === "国内" || t.region === "国際" || t.region === "国内×国際" ? t.region : "国内×国際",
      title: t.title,
      summary: t.summary,
      structurePoint: t.structurePoint,
      lifeImpact: t.lifeImpact,
      impactLevel: t.impactLevel === 1 || t.impactLevel === 2 || t.impactLevel === 3 ? t.impactLevel : 2,
      relatedNodeIds: (t.relatedNodeIds ?? []).filter((id) => validNodeIds.has(id)),
      relatedStoryId: t.relatedStoryId,
      keyTerms: t.keyTerms ?? [],
      sources: t.sources ?? ["RSS報道"],
    })),
    wordOfTheDay: wordTerm,
  };

  return { digest, newGlossary: [wordTerm] };
}
