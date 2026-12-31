import type { Config } from "@netlify/functions";
import { generateDailyDigestWithAI, isAiGatewayAvailable } from "./lib/ai.mts";
import { loadAppData, saveDigestUpdate } from "./lib/store.mts";

export default async (req: Request) => {
  const payload = await req.json().catch(() => ({}));
  console.log("[daily-update] triggered. next_run:", payload?.next_run ?? "unknown");

  if (!isAiGatewayAvailable()) {
    console.log("[daily-update] AI Gateway is not active yet; skipping scheduled generation.");
    return;
  }

  try {
    const current = await loadAppData();
    const { digest, newGlossary } = await generateDailyDigestWithAI(current);
    await saveDigestUpdate(current, digest, newGlossary);
    console.log(`[daily-update] Saved digest for ${digest.date} (${digest.topics.length} topics).`);
  } catch (err) {
    console.error("[daily-update] Failed to update daily digest:", err);
  }
};

export const config: Config = {
  // 12:00 UTC = 21:00 JST (Asia/Tokyo, no DST)
  schedule: "0 12 * * *",
};
