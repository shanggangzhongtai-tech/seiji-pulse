import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import type { UserProgress } from "../../src/types";

const STORE_NAME = "seiji-pulse-user-sync";

function sanitizeSyncKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 64);
}

function mergeProgress(a: UserProgress, b: Partial<UserProgress>): UserProgress {
  const customMap = new Map<string, UserProgress["customTerms"][number]>();
  for (const term of [...(a.customTerms ?? []), ...(b.customTerms ?? [])]) {
    if (term?.term && !customMap.has(term.term)) customMap.set(term.term, term);
  }
  return {
    readTopicIds: Array.from(new Set([...(a.readTopicIds ?? []), ...(b.readTopicIds ?? [])])),
    masteredTermIds: Array.from(new Set([...(a.masteredTermIds ?? []), ...(b.masteredTermIds ?? [])])),
    customTerms: Array.from(customMap.values()).slice(0, 100),
    activeDates: Array.from(new Set([...(a.activeDates ?? []), ...(b.activeDates ?? [])])).sort(),
    notesByTopic: { ...(b.notesByTopic ?? {}), ...(a.notesByTopic ?? {}) },
    completedLessonIds: Array.from(
      new Set([...(a.completedLessonIds ?? []), ...(b.completedLessonIds ?? [])])
    ),
    solvedQuizIds: Array.from(new Set([...(a.solvedQuizIds ?? []), ...(b.solvedQuizIds ?? [])])),
  };
}

export default async (req: Request) => {
  const body = (await req.json().catch(() => null)) as {
    syncKey?: string;
    progress?: UserProgress;
  } | null;

  const key = sanitizeSyncKey(body?.syncKey ?? "");
  if (key.length < 6 || !body?.progress) {
    return Response.json(
      { error: "6文字以上の英数字の同期コードを指定してください。" },
      { status: 400 }
    );
  }

  try {
    const store = getStore({ name: STORE_NAME, consistency: "strong" });
    const existing = (await store.get(`sync-${key}`, { type: "json" })) as Partial<UserProgress> | null;
    const merged = existing ? mergeProgress(body.progress, existing) : body.progress;
    await store.setJSON(`sync-${key}`, merged);
    return Response.json({ progress: merged, syncedAt: new Date().toISOString() });
  } catch (err) {
    return Response.json(
      { error: `同期エラー: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    );
  }
};

export const config: Config = {
  path: "/api/sync",
  method: "POST",
};
