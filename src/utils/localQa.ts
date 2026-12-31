import type {
  AiQualityMode,
  AppDataPayload,
  ChatContextTarget,
  DomainKey,
  GroundingSource,
} from "../types";

export interface LocalQaResult {
  answer: string;
  suggestedTerms: Array<{ term: string; shortDef: string; domain: DomainKey }>;
  groundingSources?: GroundingSource[];
  modelUsed: string;
  usedWebSearch?: boolean;
  mode: "gemini-direct" | "knowledge-engine";
}

const GEMINI_KEY_STORAGE = "seiji-pulse-gemini-key";
const AI_MODE_STORAGE = "seiji-pulse-ai-mode";
const WEB_SEARCH_STORAGE = "seiji-pulse-web-search";

const FALLBACK_PRO_MODELS = [
  "gemini-3.5-pro",
  "gemini-3.1-pro-preview",
  "gemini-3-pro-preview",
  "gemini-2.5-pro",
  "gemini-3.8-flash",
  "gemini-2.5-flash",
];

const FALLBACK_FLASH_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.5-flash",
  "gemini-2.5-flash",
];

let discoveredModelsCache: { keyPrefix: string; pro: string[]; flash: string[] } | null = null;

export function getSavedGeminiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export function setSavedGeminiKey(key: string): void {
  discoveredModelsCache = null;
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

export function getSavedAiMode(): AiQualityMode {
  try {
    return localStorage.getItem(AI_MODE_STORAGE) === "flash" ? "flash" : "pro";
  } catch {
    return "pro";
  }
}

export function setSavedAiMode(mode: AiQualityMode): void {
  try {
    localStorage.setItem(AI_MODE_STORAGE, mode);
  } catch {
    // ignore
  }
}

export function getSavedWebSearch(): boolean {
  try {
    return localStorage.getItem(WEB_SEARCH_STORAGE) !== "false";
  } catch {
    return true;
  }
}

export function setSavedWebSearch(enabled: boolean): void {
  try {
    localStorage.setItem(WEB_SEARCH_STORAGE, enabled ? "true" : "false");
  } catch {
    // ignore
  }
}

function versionScore(modelId: string): number {
  const m = modelId.match(/gemini-(\d+)(?:\.(\d+))?/i);
  if (!m) return 0;
  const major = Number(m[1] ?? 0);
  const minor = Number(m[2] ?? 0);
  const stableBonus = modelId.includes("exp") ? -0.05 : modelId.includes("preview") ? -0.01 : 0.02;
  return major * 10 + minor + stableBonus;
}

export async function discoverBestGeminiModels(
  apiKey: string
): Promise<{ pro: string[]; flash: string[] }> {
  const keyPrefix = apiKey.slice(0, 12);
  if (discoveredModelsCache && discoveredModelsCache.keyPrefix === keyPrefix) {
    return { pro: discoveredModelsCache.pro, flash: discoveredModelsCache.flash };
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`
    );
    if (res.ok) {
      const json = (await res.json()) as {
        models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
      };
      const ids = (json.models ?? [])
        .filter((m) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
        .map((m) => (m.name ?? "").replace(/^models\//, ""))
        .filter(
          (id) =>
            id.startsWith("gemini-") &&
            !id.includes("image") &&
            !id.includes("audio") &&
            !id.includes("tts") &&
            !id.includes("embedding") &&
            !id.includes("robotics") &&
            !id.includes("computer-use")
        );

      const proModels = ids
        .filter((id) => id.includes("pro") && !id.includes("1.0") && !id.includes("1.5"))
        .sort((a, b) => versionScore(b) - versionScore(a));

      const flashModels = ids
        .filter((id) => id.includes("flash") && !id.includes("lite") && !id.includes("1.5"))
        .sort((a, b) => versionScore(b) - versionScore(a));

      const flashLiteModels = ids
        .filter((id) => id.includes("flash") && id.includes("lite"))
        .sort((a, b) => versionScore(b) - versionScore(a));

      // Keep top 2 Pro models first, then immediately fall back to top Flash (with deep thinking) so free-tier keys never stall on Pro 429s
      const pro = Array.from(
        new Set([
          ...proModels.slice(0, 2),
          ...flashModels.slice(0, 3),
          ...FALLBACK_FLASH_MODELS,
          ...flashLiteModels.slice(0, 2),
        ])
      );
      const flash = Array.from(
        new Set([...flashModels.slice(0, 4), ...FALLBACK_FLASH_MODELS, ...flashLiteModels.slice(0, 2)])
      );
      discoveredModelsCache = { keyPrefix, pro, flash };
      return { pro, flash };
    }
  } catch {
    // Use static fallback chain
  }
  return { pro: FALLBACK_PRO_MODELS, flash: FALLBACK_FLASH_MODELS };
}

function parseAnswerAndTerms(raw: string): {
  answer: string;
  suggestedTerms: Array<{ term: string; shortDef: string; domain: DomainKey }>;
} {
  const validDomains = new Set<DomainKey>([
    "japan-politics",
    "world-governance",
    "economy-trade",
    "security",
    "daily-life",
    "tech-energy",
  ]);
  const lines = raw.split(/\r?\n/);
  const kept: string[] = [];
  const suggestedTerms: Array<{ term: string; shortDef: string; domain: DomainKey }> = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("【用語】")) {
      const payload = trimmed.replace(/^【用語】/, "").trim();
      const [term, shortDef, dom] = payload.split("|").map((s) => s.trim());
      if (term && shortDef) {
        const domain = validDomains.has(dom as DomainKey) ? (dom as DomainKey) : "japan-politics";
        suggestedTerms.push({ term, shortDef, domain });
      }
    } else {
      kept.push(line);
    }
  }

  return {
    answer: kept.join("\n").trim(),
    suggestedTerms: suggestedTerms.slice(0, 2),
  };
}

export async function askGeminiDirectly(
  apiKey: string,
  question: string,
  contextTarget: ChatContextTarget | null,
  digestOverview: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  qualityMode: AiQualityMode,
  webSearchEnabled: boolean
): Promise<LocalQaResult> {
  const { pro, flash } = await discoverBestGeminiModels(apiKey);
  const candidates = qualityMode === "pro" ? pro : flash;

  const historyText = history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "ユーザー" : "AI"}: ${m.content}`)
    .join("\n");

  const depthInstruction =
    qualityMode === "pro"
      ? `【高精度・深掘りモード】
表面的なニュース要約に留めず、戦後史・制度の仕組み・利害関係者の対立軸（与野党・財務省/経産省・米中欧・国際機関）・経済/安保/生活への連鎖ルートまで論理的に構造化して解説してください。
ただし専門用語は必ず噛み砕き、初心者でもスッと腹落ちする「身近な例え」を1つ入れてください。文字数は500〜800文字程度で濃密かつ読みやすくまとめてください。`
      : `【高速モード】
初心者にも30秒で伝わるように、要点を300〜420文字程度で簡潔にまとめてください。`;

  const prompt = `あなたは最上位レベルの分析力と分かりやすさを兼ね備えた「日本政治・世界行政・現代史・経済」の専属コーチです。

${depthInstruction}

注目中のトピック:
タイトル: ${contextTarget?.title ?? "全般（日本政治・世界行政・歴史・経済）"}
詳細: ${contextTarget?.detail ?? "特になし"}

アプリ収録の最新ダイジェスト概要:
${digestOverview}

直前の会話履歴:
${historyText || "なし"}

ユーザーの質問:
${question}

出力フォーマット（必ずこの見出し構成で、マークダウンの「**」記号は使わず読みやすく書いてください）:
■ ひとことで言うと（結論）
...

■ 歴史・仕組みの背景（なぜ起きているか）
...

■ 国内・国外・他分野へのつながり
...

■ 私たちの生活・今後の注目ポイント
...

最後に、回答の中で特に覚えておくと得する重要用語を最大2つ、以下の専用形式で1行ずつ末尾に書いてください:
【用語】用語名|30文字以内のやさしい一言定義|japan-politics または world-governance または economy-trade または security または daily-life または tech-energy`;

  let lastError: unknown;

  for (const model of candidates.slice(0, 8)) {
    const attempts = webSearchEnabled ? [true, false] : [false];
    for (const useSearch of attempts) {
      try {
        const body: Record<string, unknown> = {
          contents: [{ parts: [{ text: prompt }] }],
        };
        if (qualityMode === "pro" && model.includes("2.5-flash")) {
          body.generationConfig = {
            thinkingConfig: { thinkingBudget: 4096 },
          };
        }
        if (useSearch) {
          body.tools = [{ google_search: {} }];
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
          const errText = await res.text().catch(() => "");
          lastError = new Error(`${model} HTTP ${res.status}: ${errText.slice(0, 140)}`);
          // If search failed (400/403/429), retry same model without search before moving to next candidate
          if (useSearch) continue;
          break;
        }

        const json = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
            groundingMetadata?: {
              groundingChunks?: Array<{ web?: { title?: string; uri?: string } }>;
            };
          }>;
        };

        const cand = json.candidates?.[0];
        const rawText = (cand?.content?.parts ?? [])
          .map((p) => p.text ?? "")
          .join("\n")
          .trim();

        if (!rawText) continue;

        const { answer, suggestedTerms } = parseAnswerAndTerms(rawText);
        const groundingSources: GroundingSource[] = (cand?.groundingMetadata?.groundingChunks ?? [])
          .map((c) => ({
            title: c.web?.title?.trim() ?? "",
            uri: c.web?.uri?.trim() ?? "",
          }))
          .filter((s) => s.title && s.uri)
          .slice(0, 4);

        return {
          answer,
          suggestedTerms,
          groundingSources,
          modelUsed: model,
          usedWebSearch: useSearch && groundingSources.length > 0,
          mode: "gemini-direct",
        };
      } catch (err) {
        lastError = err;
      }
    }
  }

  throw lastError ?? new Error("Gemini APIの呼び出しに失敗しました。APIキーをご確認ください。");
}

export function answerWithKnowledgeEngine(
  question: string,
  contextTarget: ChatContextTarget | null,
  data: AppDataPayload
): LocalQaResult {
  const combined = `${question} ${contextTarget?.title ?? ""} ${contextTarget?.detail ?? ""}`.toLowerCase();
  const allTopics = data.digests.flatMap((d) => d.topics);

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

  const matchedTerms = data.glossary
    .filter((g) => {
      const termLower = g.term.toLowerCase();
      return (
        combined.includes(termLower.split("（")[0]) ||
        matchedTopic.keyTerms.some((kt) => g.term.includes(kt) || kt.includes(g.term.split("（")[0]))
      );
    })
    .slice(0, 2);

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
    modelUsed: "内蔵知識ベース（APIキー設定で最新Pro＋Google検索に進化）",
    usedWebSearch: false,
    mode: "knowledge-engine",
  };
}
