import type { UserProgress } from "../types";

export interface SyncConfig {
  provider: "none" | "github-gist" | "netlify";
  githubToken: string;
  gistId: string;
  netlifySyncKey: string;
  lastSyncedAt: string | null;
}

const SYNC_CONFIG_KEY = "seiji-pulse-sync-config-v1";
const GIST_FILENAME = "seiji-pulse-progress.json";
const GIST_DESCRIPTION = "SeijiPulse Study Progress Auto-Sync (Private)";

export const DEFAULT_SYNC_CONFIG: SyncConfig = {
  provider: "none",
  githubToken: "",
  gistId: "",
  netlifySyncKey: "",
  lastSyncedAt: null,
};

export function loadSyncConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_KEY);
    if (raw) {
      return { ...DEFAULT_SYNC_CONFIG, ...(JSON.parse(raw) as Partial<SyncConfig>) };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_SYNC_CONFIG };
}

export function saveSyncConfig(config: SyncConfig): void {
  try {
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

/**
 * Lossless 2-way merge: unions all study progress across PC, iPhone, and iPad
 * so studying on different devices never overwrites another device's completed work.
 */
export function mergeUserProgress(a: UserProgress, b: Partial<UserProgress>): UserProgress {
  const customMap = new Map<string, UserProgress["customTerms"][number]>();
  for (const term of [...(a.customTerms ?? []), ...(b.customTerms ?? [])]) {
    if (term?.term && !customMap.has(term.term)) {
      customMap.set(term.term, term);
    }
  }

  return {
    readTopicIds: Array.from(new Set([...(a.readTopicIds ?? []), ...(b.readTopicIds ?? [])])),
    masteredTermIds: Array.from(
      new Set([...(a.masteredTermIds ?? []), ...(b.masteredTermIds ?? [])])
    ),
    customTerms: Array.from(customMap.values()).slice(0, 100),
    activeDates: Array.from(new Set([...(a.activeDates ?? []), ...(b.activeDates ?? [])])).sort(),
    notesByTopic: { ...(b.notesByTopic ?? {}), ...(a.notesByTopic ?? {}) },
    completedLessonIds: Array.from(
      new Set([...(a.completedLessonIds ?? []), ...(b.completedLessonIds ?? [])])
    ),
    solvedQuizIds: Array.from(new Set([...(a.solvedQuizIds ?? []), ...(b.solvedQuizIds ?? [])])),
  };
}

async function githubFetch(url: string, token: string, init?: RequestInit): Promise<Response> {
  return fetch(url, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

async function findOrCreateSyncGist(
  token: string,
  knownGistId: string,
  initialProgress: UserProgress
): Promise<{ gistId: string; remoteProgress: Partial<UserProgress> | null }> {
  // 1. Try known Gist ID first
  if (knownGistId) {
    const res = await githubFetch(`https://api.github.com/gists/${knownGistId}`, token);
    if (res.ok) {
      const gist = (await res.json()) as {
        id: string;
        files?: Record<string, { content?: string }>;
      };
      const content = gist.files?.[GIST_FILENAME]?.content;
      const remoteProgress = content ? (JSON.parse(content) as Partial<UserProgress>) : null;
      return { gistId: gist.id, remoteProgress };
    }
  }

  // 2. Auto-discover existing SeijiPulse Secret Gist on the user's account
  const listRes = await githubFetch("https://api.github.com/gists?per_page=100", token);
  if (!listRes.ok) {
    throw new Error(`GitHub認証エラー (HTTP ${listRes.status})。gist権限付きトークンを確認してください。`);
  }
  const gists = (await listRes.json()) as Array<{
    id: string;
    files?: Record<string, { filename?: string }>;
  }>;
  const existing = gists.find((g) => Boolean(g.files?.[GIST_FILENAME]));
  if (existing) {
    const detailRes = await githubFetch(`https://api.github.com/gists/${existing.id}`, token);
    if (detailRes.ok) {
      const detail = (await detailRes.json()) as {
        id: string;
        files?: Record<string, { content?: string }>;
      };
      const content = detail.files?.[GIST_FILENAME]?.content;
      const remoteProgress = content ? (JSON.parse(content) as Partial<UserProgress>) : null;
      return { gistId: detail.id, remoteProgress };
    }
  }

  // 3. Create a new private (secret) Gist automatically
  const createRes = await githubFetch("https://api.github.com/gists", token, {
    method: "POST",
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(initialProgress, null, 2),
        },
      },
    }),
  });
  if (!createRes.ok) {
    throw new Error(`非公開Gistの作成に失敗しました (HTTP ${createRes.status})。`);
  }
  const created = (await createRes.json()) as { id: string };
  return { gistId: created.id, remoteProgress: null };
}

export async function syncWithCloud(
  config: SyncConfig,
  localProgress: UserProgress
): Promise<{ merged: UserProgress; updatedConfig: SyncConfig }> {
  if (config.provider === "github-gist" && config.githubToken.trim()) {
    const token = config.githubToken.trim();
    const { gistId, remoteProgress } = await findOrCreateSyncGist(
      token,
      config.gistId.trim(),
      localProgress
    );
    const merged = remoteProgress ? mergeUserProgress(localProgress, remoteProgress) : localProgress;

    const patchRes = await githubFetch(`https://api.github.com/gists/${gistId}`, token, {
      method: "PATCH",
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(merged, null, 2),
          },
        },
      }),
    });
    if (!patchRes.ok) {
      throw new Error(`クラウド保存に失敗しました (HTTP ${patchRes.status})`);
    }

    const updatedConfig: SyncConfig = {
      ...config,
      gistId,
      lastSyncedAt: new Date().toISOString(),
    };
    saveSyncConfig(updatedConfig);
    return { merged, updatedConfig };
  }

  if (config.provider === "netlify" && config.netlifySyncKey.trim()) {
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        syncKey: config.netlifySyncKey.trim(),
        progress: localProgress,
      }),
    });
    const contentType = res.headers.get("content-type") ?? "";
    if (!res.ok || !contentType.includes("application/json")) {
      throw new Error("Netlify同期APIはNetlify公開版で利用できます。GitHub PagesではGitHub自動同期をご利用ください。");
    }
    const json = (await res.json()) as { progress: UserProgress };
    const merged = mergeUserProgress(localProgress, json.progress);
    const updatedConfig: SyncConfig = {
      ...config,
      lastSyncedAt: new Date().toISOString(),
    };
    saveSyncConfig(updatedConfig);
    return { merged, updatedConfig };
  }

  return { merged: localProgress, updatedConfig: config };
}

export interface PairingBundle {
  v: 1;
  progress: UserProgress;
  githubToken?: string;
  gistId?: string;
  geminiKey?: string;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function createPairingUrl(bundle: PairingBundle): string {
  const encoded = toBase64Url(JSON.stringify(bundle));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#pair=${encoded}`;
}

export function parsePairingFromHash(hash: string): PairingBundle | null {
  if (!hash.startsWith("#pair=")) return null;
  try {
    const encoded = hash.slice("#pair=".length);
    const parsed = JSON.parse(fromBase64Url(encoded)) as PairingBundle;
    if (parsed && parsed.v === 1 && parsed.progress) {
      return parsed;
    }
  } catch {
    // invalid hash payload
  }
  return null;
}
