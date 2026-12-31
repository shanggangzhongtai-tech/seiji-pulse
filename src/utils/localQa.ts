import type { AppDataPayload, ChatContextTarget, DomainKey } from "../types";

export interface LocalQaResult {
  answer: string;
  suggestedTerms: Array<{ term: string; shortDef: string; domain: DomainKey }>;
  mode: "gemini-direct" | "knowledge-engine";
}

const GEMINI_KEY_STORAGE = "seiji-pulse-gemini-key";

export function getSavedGeminiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export function setSavedGeminiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

export async function askGeminiDirectly(
  apiKey: string,
  question: string,
  contextTarget: ChatContextTarget | null,
  digestOverview: string
): Promise<LocalQaResult> {
  const prompt = `あなたは忙しい社会人のための「日本政治・世界行政」解説コーチです。
注目トピック: ${contextTarget?.title ?? "全般"}
詳細: ${contextTarget?.detail ?? "なし"}
今日のダイジェスト: ${digestOverview}
質問: ${question}

以下のJSON形式のみで返答してください:
{
  "answer": "『■ ひとことで言うと』『■ 背景とつながり（国内・国外・他分野）』『■ 私たちの生活への影響』の3見出しで300〜420文字程度の平易な日本語解説",
  "suggestedTerms": [
    { "term": "重要用語（最大2つ）", "shortDef": "30文字以内の説明", "domain": "japan-politics | world-governance | economy-trade | security | daily-life | tech-energy" }
  ]
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleaned) as {
    answer?: string;
    suggestedTerms?: Array<{ term: string; shortDef: string; domain: DomainKey }>;
  };
  return {
    answer: parsed.answer ?? raw,
    suggestedTerms: (parsed.suggestedTerms ?? []).slice(0, 2),
    mode: "gemini-direct",
  };
}

export function answerWithKnowledgeEngine(
  question: string,
  contextTarget: ChatContextTarget | null,
  data: AppDataPayload
): LocalQaResult {
  const combined = `${question} ${contextTarget?.title ?? ""} ${contextTarget?.detail ?? ""}`.toLowerCase();
  const allTopics = data.digests.flatMap((d) => d.topics);

  // Match best topic
  const scoredTopics = allTopics
    .map((t) => {
      let score = 0;
      const hay = `${t.title} ${t.summary} ${t.structurePoint} ${t.lifeImpact} ${t.keyTerms.join(" ")}`.toLowerCase();
      if (contextTarget?.title && t.title.includes(contextTarget.title.slice(0, 8))) score += 10;
      const keywords = [
        "予算", "税", "消費税", "国会", "定数", "選挙", "比例",
        "関税", "トランプ", "米中", "ustr", "wto", "貿易", "輸出", "円安",
        "国連", "安保理", "拒否権", "キューバ", "中東", "イラン", "原油", "eu", "物価", "生活", "家計", "金利",
      ];
      for (const kw of keywords) {
        if (combined.includes(kw) && hay.includes(kw)) score += 3;
      }
      return { topic: t, score };
    })
    .sort((a, b) => b.score - a.score);

  const matchedTopic = scoredTopics[0]?.score > 0 ? scoredTopics[0].topic : allTopics[0];

  // Match glossary terms
  const matchedTerms = data.glossary
    .filter((g) => {
      const termLower = g.term.toLowerCase();
      return (
        combined.includes(termLower.split("（")[0]) ||
        matchedTopic.keyTerms.some((kt) => g.term.includes(kt) || kt.includes(g.term.split("（")[0]))
      );
    })
    .slice(0, 2);

  // Match causal graph links
  const nodeMap = new Map(data.graph.nodes.map((n) => [n.id, n]));
  const relatedEdges = data.graph.edges
    .filter(
      (e) =>
        matchedTopic.relatedNodeIds.includes(e.from) || matchedTopic.relatedNodeIds.includes(e.to)
    )
    .slice(0, 2);

  const flowSummary = relatedEdges
    .map((e) => {
      const f = nodeMap.get(e.from)?.label ?? e.from;
      const t = nodeMap.get(e.to)?.label ?? e.to;
      return `・${f} →（${e.label}）→ ${t}`;
    })
    .join("\n");

  const matchedStory = data.storylines.find((s) => s.id === matchedTopic.relatedStoryId);
  const nextStep = matchedStory?.steps.find((s) => s.phase === "今後の予定");

  // Tailor answer slightly by question intent
  const asksLife = /生活|家計|スーパー|値段|物価|給料|金利/.test(question);
  const asksNext = /今後|これから|予定|どうな/.test(question);

  let headlineAnswer = matchedTopic.summary;
  if (asksLife) {
    headlineAnswer = `${matchedTopic.lifeImpact}（関連：${matchedTopic.title}）`;
  } else if (asksNext && nextStep) {
    headlineAnswer = `次のヤマ場は「${nextStep.dateLabel}：${nextStep.title}」です。${nextStep.detail}`;
  } else if (contextTarget?.type === "term") {
    const exactTerm = data.glossary.find((g) => contextTarget.title.includes(g.term.split("（")[0]));
    if (exactTerm) {
      headlineAnswer = `${exactTerm.term}は「${exactTerm.shortDef}」です。${exactTerm.detail}`;
    }
  }

  const answer = [
    `■ ひとことで言うと\n${headlineAnswer}`,
    `■ 背景とつながり（国内・国外・他分野）\n${matchedTopic.structurePoint}${
      flowSummary ? `\n\n【関連する波及ルート】\n${flowSummary}` : ""
    }`,
    `■ 私たちの生活への影響\n${matchedTopic.lifeImpact}${
      nextStep ? `\n\n※ 今後の注目：${nextStep.dateLabel}「${nextStep.title}」` : ""
    }`,
  ].join("\n\n");

  return {
    answer,
    suggestedTerms: matchedTerms.map((g) => ({
      term: g.term,
      shortDef: g.shortDef,
      domain: g.domain,
    })),
    mode: "knowledge-engine",
  };
}
