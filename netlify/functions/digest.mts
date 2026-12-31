import type { Config } from "@netlify/functions";
import { generateDailyDigestWithAI, isAiGatewayAvailable } from "./lib/ai.mts";
import { loadAppData, saveDigestUpdate } from "./lib/store.mts";

export default async (req: Request) => {
  const aiAvailable = isAiGatewayAvailable();

  if (req.method === "GET") {
    const data = await loadAppData();
    return Response.json({
      ...data,
      aiAvailable,
      lastSyncedAt: data.lastSyncedAt ?? new Date().toISOString(),
    });
  }

  if (req.method === "POST") {
    const current = await loadAppData();
    if (!aiAvailable) {
      return Response.json(
        {
          ...current,
          aiAvailable: false,
          notice:
            "AI自動更新はNetlify本番デプロイ後に有効化されます。現在は最新の収録ダイジェストを表示しています。",
        },
        { status: 200 }
      );
    }

    try {
      const { digest, newGlossary } = await generateDailyDigestWithAI(current);
      const updated = await saveDigestUpdate(current, digest, newGlossary);
      return Response.json({
        ...updated,
        aiAvailable: true,
        notice: `${digest.date} の最新ニュースからダイジェストを更新しました。`,
      });
    } catch (err) {
      return Response.json(
        {
          ...current,
          aiAvailable: true,
          error: `最新ニュースのAI生成中にエラーが発生しました: ${err instanceof Error ? err.message : String(err)}`,
        },
        { status: 500 }
      );
    }
  }

  return new Response("Method Not Allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/digest",
  method: ["GET", "POST"],
};
