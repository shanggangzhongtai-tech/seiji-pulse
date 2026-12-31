import { getStore } from "@netlify/blobs";
import { SEED_DATA } from "../../../src/data/seedData";
import type { AppDataPayload, DailyDigest, GlossaryTerm } from "../../../src/types";

const STORE_NAME = "seiji-pulse-data";
const DATA_KEY = "app-state-v1";

export async function loadAppData(): Promise<AppDataPayload> {
  try {
    const store = getStore(STORE_NAME);
    const saved = (await store.get(DATA_KEY, { type: "json" })) as AppDataPayload | null;
    if (saved && Array.isArray(saved.digests) && saved.digests.length > 0) {
      return {
        ...SEED_DATA,
        ...saved,
        graph: saved.graph?.nodes?.length ? saved.graph : SEED_DATA.graph,
        storylines: saved.storylines?.length ? saved.storylines : SEED_DATA.storylines,
        foundations: SEED_DATA.foundations,
      };
    }
  } catch {
    // Fallback cleanly to bundled seed data when running without Blobs context
  }
  return structuredClone(SEED_DATA);
}

export async function saveDigestUpdate(
  current: AppDataPayload,
  newDigest: DailyDigest,
  newGlossary: GlossaryTerm[]
): Promise<AppDataPayload> {
  const otherDigests = current.digests.filter((d) => d.date !== newDigest.date);
  const mergedDigests = [newDigest, ...otherDigests].slice(0, 30);

  const existingTerms = new Set(current.glossary.map((g) => g.term));
  const addedGlossary = newGlossary.filter((g) => !existingTerms.has(g.term));

  const nextState: AppDataPayload = {
    ...current,
    digests: mergedDigests,
    glossary: [...addedGlossary, ...current.glossary].slice(0, 120),
    lastSyncedAt: new Date().toISOString(),
  };

  try {
    const store = getStore(STORE_NAME);
    await store.setJSON(DATA_KEY, nextState);
  } catch {
    // Local dev without Blobs still returns updated state in response
  }
  return nextState;
}
