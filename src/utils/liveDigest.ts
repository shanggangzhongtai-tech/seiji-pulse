import type { AppDataPayload, DailyDigest, DomainKey, GlossaryTerm } from "../types";
import { discoverBestGeminiModels } from "./localQa";

const LOCAL_DIGESTS_KEY = "seiji-pulse-local-digests-v1";

export function getTodayJstDate(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export function loadLocalDigests(): DailyDigest[] {
  try {
    const raw = localStorage.getItem(LOCAL_DIGESTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyDigest[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveLocalDigest(digest: DailyDigest): DailyDigest[] {
  const existing = loadLocalDigests().filter((d) => d.date !== digest.date);
  const next = [digest, ...existing].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  try {
    localStorage.setItem(LOCAL_DIGESTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export interface PublishedFeedPayload {
  digests: DailyDigest[];
  glossary?: GlossaryTerm[];
  lastUpdatedAt?: string;
}

export async function fetchPublishedFeed(): Promise<PublishedFeedPayload | null> {
  try {
    const res = await fetch(`./data/digests.json?t=${Date.now()}`, { cache: "no-store" });
    const ct = res.headers.get("content-type") ?? "";
    if (!res.ok || !ct.includes("application/json")) return null;
    const json = (await res.json()) as PublishedFeedPayload;
    if (Array.isArray(json.digests) && json.digests.length > 0) {
      return json;
    }
  } catch {
    // offline or unavailable
  }
  return null;
}

/**
 * Merges seed data, published GitHub Actions feed, Netlify API data, and local AI-generated digests.
 * Guarantees newest-first date ordering AND automatically registers every day's wordOfTheDay into glossary.
 */
export function mergeFeedIntoAppData(
  base: AppDataPayload,
  extraDigests: DailyDigest[],
  extraGlossary: GlossaryTerm[] = []
): AppDataPayload {
  const digestByDate = new Map<string, DailyDigest>();
  for (const d of base.digests) {
    digestByDate.set(d.date, d);
  }
  for (const d of extraDigests) {
    const prev = digestByDate.get(d.date);
    if (!prev || d.generatedBy === "ai-gateway" || (d.updatedAt ?? "") >= (prev.updatedAt ?? "")) {
      digestByDate.set(d.date, d);
    }
  }

  const digests = Array.from(digestByDate.values())
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);

  const glossaryByTerm = new Map<string, GlossaryTerm>();
  // Register every day's Word of the Day first so newest terms appear at the top of Glossary
  for (const d of digests) {
    if (d.wordOfTheDay?.term && !glossaryByTerm.has(d.wordOfTheDay.term)) {
      glossaryByTerm.set(d.wordOfTheDay.term, d.wordOfTheDay);
    }
  }
  for (const g of [...extraGlossary, ...base.glossary]) {
    if (g?.term && !glossaryByTerm.has(g.term)) {
      glossaryByTerm.set(g.term, g);
    }
  }

  return {
    ...base,
    digests,
    glossary: Array.from(glossaryByTerm.values()).slice(0, 140),
  };
}

export async function generateTodayDigestClientSide(
  apiKey: string,
  currentData: AppDataPayload
): Promise<DailyDigest> {
  const today = getTodayJstDate();
  const { flash } = await discoverBestGeminiModels(apiKey);
  const candidates = Array.from(new Set([...flash.slice(0, 4), "gemini-3.8-flash", "gemini-2.5-flash"]));

  const recentTitles = currentData.digests
    .slice(0, 3)
    .flatMap((d) => d.topics.map((t) => `[${d.date}] ${t.title}`))
    .join("\n");
  const usedWords = Array.from(
    new Set([
      ...currentData.digests.map((d) => d.wordOfTheDay?.term).filter(Boolean),
      ...currentData.glossary.map((g) => g.term).filter(Boolean),
    ])
  ).join("、");

  const prompt = `あなたは「1分で分かる日本政治・世界行政ナビ」の編集長です。
今日の日付（日本時間）: ${today}

Google検索を使って、今日（${today}）または直近24時間の日本の政治ニュース（国会・首相・予算・政策・政党）と世界行政・国際情勢ニュース（国連・G7・EU・米国・中国・中東・関税・安全保障）を調べ、3件の重要トピックと新しい「今日の1語」を作成してください。

すでに掲載済みの直近トピック（同じ話題の丸写しは避け、新展開があれば続報として書いてください）:
${recentTitles}

すでに使った「今日の1語」（重複禁止・必ず新しい政治/行政/国際経済用語を1つ選ぶこと）:
${usedWords}

利用可能な相関図ノードID:
us-tariff, wto-rules, eu-strategy, us-foreign, un-sc, mideast-energy, jp-export, jp-diet, jp-budget, jp-tax-cut, life-prices

利用可能なストーリーID:
story-jp-fiscal, story-trade-realignment, story-global-order

以下のJSON形式だけを出力してください（前後に説明文は不要）:
{
  "headline": "今日(${today})の全体を一言で表す38文字以内の見出し",
  "topics": [
    {
      "domain": "japan-politics",
      "region": "国内",
      "title": "30〜44文字の分かりやすい見出し",
      "summary": "何が起きたか2〜3文（110〜160文字）",
      "structurePoint": "背景・政治や国際機関の仕組みとのつながり（90〜130文字）",
      "lifeImpact": "私たちの生活・物価・仕事への影響（60〜100文字）",
      "impactLevel": 3,
      "relatedNodeIds": ["jp-diet", "jp-budget"],
      "relatedStoryId": "story-jp-fiscal",
      "keyTerms": ["用語1", "用語2"],
      "sources": ["報道"]
    }
  ],
  "wordOfTheDay": {
    "term": "新しい今日の1語（カッコ読み付き可）",
    "reading": "よみがな",
    "domain": "japan-politics",
    "shortDef": "35文字以内のひとこと定義",
    "detail": "初心者でも30秒で理解できる解説（100〜140文字）"
  }
}

domainは japan-politics / world-governance / economy-trade / security / daily-life / tech-energy のいずれか。topicsは必ず3件（日本政治1〜2件、世界行政・国際1〜2件）。`;

  const validDomains = new Set<DomainKey>([
    "japan-politics",
    "world-governance",
    "economy-trade",
    "security",
    "daily-life",
    "tech-energy",
  ]);
  const validNodes = new Set(currentData.graph.nodes.map((n) => n.id));

  let lastErr: unknown;
  for (const model of candidates) {
    // Try with Google Search Grounding first (plain text JSON), then without search (json mime)
    for (const useSearch of [true, false]) {
      try {
        const body: Record<string, unknown> = {
          contents: [{ parts: [{ text: prompt }] }],
        };
        if (useSearch) {
          body.tools = [{ google_search: {} }];
        } else {
          body.generationConfig = { responseMimeType: "application/json" };
        }
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        );
        if (!res.ok) {
          lastErr = new Error(`${model} HTTP ${res.status}`);
          if (useSearch) continue;
          break;
        }
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = (json.candidates?.[0]?.content?.parts ?? [])
          .map((p) => p.text ?? "")
          .join("\n")
          .trim();

        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) continue;
        const parsed = JSON.parse(jsonMatch[0]) as {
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

        if (!Array.isArray(parsed.topics) || parsed.topics.length === 0 || !parsed.wordOfTheDay?.term) {
          continue;
        }

        const word: GlossaryTerm = {
          id: `term-${today}-${Math.random().toString(36).slice(2, 6)}`,
          term: parsed.wordOfTheDay.term,
          reading: parsed.wordOfTheDay.reading,
          domain: validDomains.has(parsed.wordOfTheDay.domain)
            ? parsed.wordOfTheDay.domain
            : "japan-politics",
          shortDef: parsed.wordOfTheDay.shortDef,
          detail: parsed.wordOfTheDay.detail,
          addedDate: today,
        };

        return {
          date: today,
          headline: parsed.headline,
          readMinutes: 2,
          generatedBy: "ai-gateway",
          updatedAt: new Date().toISOString(),
          topics: parsed.topics.slice(0, 3).map((t, idx) => ({
            id: `${today}-ai-${idx + 1}`,
            domain: validDomains.has(t.domain) ? t.domain : "japan-politics",
            region:
              t.region === "国内" || t.region === "国際" || t.region === "国内×国際"
                ? t.region
                : "国内×国際",
            title: t.title,
            summary: t.summary,
            structurePoint: t.structurePoint,
            lifeImpact: t.lifeImpact,
            impactLevel:
              t.impactLevel === 1 || t.impactLevel === 2 || t.impactLevel === 3
                ? t.impactLevel
                : 2,
            relatedNodeIds: (t.relatedNodeIds ?? []).filter((id) => validNodes.has(id)),
            relatedStoryId: t.relatedStoryId,
            keyTerms: t.keyTerms ?? [],
            sources: t.sources ?? (useSearch ? ["Google最新検索"] : ["AI要約"]),
          })),
          wordOfTheDay: word,
        };
      } catch (err) {
        lastErr = err;
      }
    }
  }

  throw lastErr ?? new Error("本日のダイジェスト生成に失敗しました");
}
