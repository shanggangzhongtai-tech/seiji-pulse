import type { Config } from "@netlify/functions";
import { generateWithGemini, isAiGatewayAvailable } from "./lib/ai.mts";
import type { DomainKey } from "../../src/types";

interface AskPayload {
  question?: string;
  contextTitle?: string;
  contextDetail?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  digestOverview?: string;
  aiMode?: "pro" | "flash";
  webSearch?: boolean;
}

export default async (req: Request) => {
  const body = (await req.json().catch(() => null)) as AskPayload | null;
  const question = body?.question?.trim();
  if (!question) {
    return Response.json({ error: "質問を入力してください。" }, { status: 400 });
  }

  if (!isAiGatewayAvailable()) {
    return Response.json({
      answer: `【オフライン／ローカルプレビュー応答】\n「${question}」についてですね！\n\n現在AI Gatewayは本番環境への初回デプロイ後に自動有効化されます。公開後はこの画面から、ニュースの背景・国際機関とのつながり・自分の生活への影響を30秒で読める形でAIが即答してくれます。`,
      suggestedTerms: [],
      aiAvailable: false,
    });
  }

  const historyLines = (body?.history ?? [])
    .slice(-6)
    .map((m) => `${m.role === "user" ? "ユーザー" : "AI"}: ${m.content}`)
    .join("\n");

  const tier: "pro" | "flash" = body?.aiMode === "flash" ? "flash" : "pro";
  const depthRule =
    tier === "pro"
      ? "歴史的背景・制度の仕組み・利害の対立軸・国内/国外/他分野への連鎖・生活への影響まで、身近な例え話を1つ交えて500〜800文字程度で深く分かりやすく構造化すること。"
      : "300〜450文字程度で簡潔にまとめること。";

  const prompt = `あなたは最上位レベルの分析力と分かりやすさを兼ね備えた「日本の政治・世界行政・現代史・経済」の専属コーチです。

現在の注目コンテキスト:
タイトル: ${body?.contextTitle ?? "全般（日本政治・世界行政）"}
詳細: ${body?.contextDetail ?? "特になし"}

今日のダイジェスト概要:
${body?.digestOverview ?? ""}

これまでの会話:
${historyLines || "なし"}

ユーザーの質問:
${question}

以下のJSON形式のみで返答してください（マークダウン装飾のコードブロックは不要）:
{
  "answer": "読みやすい日本語の回答。構成は『■ ひとことで言うと（結論）』『■ 歴史・仕組みの背景』『■ 国内・国外・他分野へのつながり』『■ 私たちの生活・今後の注目ポイント』の4見出しで、${depthRule}",
  "suggestedTerms": [
    {
      "term": "回答に出てきた重要用語（最大2つ）",
      "shortDef": "30文字以内のやさしい説明",
      "domain": "japan-politics | world-governance | economy-trade | security | daily-life | tech-energy"
    }
  ]
}`;

  try {
    const { text, model } = await generateWithGemini(prompt, true, tier);
    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as {
      answer?: string;
      suggestedTerms?: Array<{ term: string; shortDef: string; domain: DomainKey }>;
    };

    return Response.json({
      answer: parsed.answer ?? text,
      suggestedTerms: Array.isArray(parsed.suggestedTerms) ? parsed.suggestedTerms.slice(0, 2) : [],
      model,
      aiAvailable: true,
    });
  } catch (err) {
    return Response.json(
      {
        error: `AI回答の生成に失敗しました: ${err instanceof Error ? err.message : String(err)}`,
      },
      { status: 500 }
    );
  }
};

export const config: Config = {
  path: "/api/ask",
  method: "POST",
};
