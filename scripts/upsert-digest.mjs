import fs from "node:fs";
import path from "node:path";

const ROOT = "C:\\Users\\shuta\\.gemini\\antigravity\\scratch\\seiji-pulse";
const DIGESTS_PATH = path.join(ROOT, "public", "data", "digests.json");
const PAYLOAD_PATH = path.join(ROOT, ".push-payload.json");

const VALID_DOMAINS = new Set([
  "japan-politics",
  "world-governance",
  "economy-trade",
  "security",
  "daily-life",
  "tech-energy",
]);

const VALID_NODES = new Set([
  "us-tariff",
  "wto-rules",
  "eu-strategy",
  "us-foreign",
  "un-sc",
  "mideast-energy",
  "jp-export",
  "jp-diet",
  "jp-budget",
  "jp-tax-cut",
  "life-prices",
]);

const VALID_STORIES = new Set([
  "story-jp-fiscal",
  "story-trade-realignment",
  "story-global-order",
]);

const inputPath = process.argv[2];
const remoteSha = (process.argv[3] || "").trim();

if (!inputPath) {
  console.error("Usage: node scripts/upsert-digest.mjs <entry.json> [remoteFileSha]");
  process.exit(1);
}

const rawEntry = JSON.parse(fs.readFileSync(inputPath, "utf8"));
if (!rawEntry?.date || !Array.isArray(rawEntry.topics) || !rawEntry.wordOfTheDay?.term) {
  console.error("Invalid digest JSON: requires date, topics[], and wordOfTheDay.term");
  process.exit(1);
}

const existing = fs.existsSync(DIGESTS_PATH)
  ? JSON.parse(fs.readFileSync(DIGESTS_PATH, "utf8"))
  : { digests: [], glossary: [] };

const date = String(rawEntry.date).slice(0, 10);
const word = {
  id: rawEntry.wordOfTheDay.id || `term-${date}-${Math.random().toString(36).slice(2, 6)}`,
  term: String(rawEntry.wordOfTheDay.term).trim(),
  reading: rawEntry.wordOfTheDay.reading ? String(rawEntry.wordOfTheDay.reading).trim() : undefined,
  domain: VALID_DOMAINS.has(rawEntry.wordOfTheDay.domain) ? rawEntry.wordOfTheDay.domain : "japan-politics",
  shortDef: String(rawEntry.wordOfTheDay.shortDef || "").trim(),
  detail: String(rawEntry.wordOfTheDay.detail || "").trim(),
  addedDate: date,
};

const normalizeTopic = (t, idx, prefix) => ({
  id: t.id || `${date}-${prefix}-${idx + 1}`,
  domain: VALID_DOMAINS.has(t.domain) ? t.domain : "japan-politics",
  region: t.region === "国内" || t.region === "国際" || t.region === "国内×国際" ? t.region : "国内×国際",
  title: String(t.title || "").trim(),
  summary: String(t.summary || "").trim(),
  structurePoint: String(t.structurePoint || "").trim(),
  lifeImpact: String(t.lifeImpact || "").trim(),
  impactLevel: t.impactLevel === 1 || t.impactLevel === 2 || t.impactLevel === 3 ? t.impactLevel : 3,
  relatedNodeIds: Array.isArray(t.relatedNodeIds)
    ? t.relatedNodeIds.filter((id) => VALID_NODES.has(id))
    : ["jp-diet", "life-prices"],
  relatedStoryId: VALID_STORIES.has(t.relatedStoryId) ? t.relatedStoryId : "story-jp-fiscal",
  keyTerms: Array.isArray(t.keyTerms) ? t.keyTerms.map(String) : [],
  sources: Array.isArray(t.sources) ? t.sources.map(String) : ["Antigravity自動ダイジェスト"],
});

const normalizedDigest = {
  date,
  headline: String(rawEntry.headline || rawEntry.topics[0]?.title || "").trim(),
  readMinutes: Number(rawEntry.readMinutes) || 2,
  generatedBy: "ai-gateway",
  updatedAt: new Date().toISOString(),
  topics: rawEntry.topics.slice(0, 12).map((t, idx) => normalizeTopic(t, idx, "ag")),
  extraTopics: Array.isArray(rawEntry.extraTopics)
    ? rawEntry.extraTopics.slice(0, 9).map((t, idx) => normalizeTopic(t, idx, "ag-extra"))
    : [],
  wordOfTheDay: word,
};

const otherDigests = (existing.digests ?? []).filter((d) => d.date !== date);
const digests = [normalizedDigest, ...otherDigests]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 30);

const glossaryMap = new Map();
glossaryMap.set(word.term, word);
for (const g of existing.glossary ?? []) {
  if (g?.term && !glossaryMap.has(g.term)) glossaryMap.set(g.term, g);
}

const nextPayload = {
  digests,
  glossary: Array.from(glossaryMap.values()).slice(0, 140),
  lastUpdatedAt: new Date().toISOString(),
};

fs.mkdirSync(path.dirname(DIGESTS_PATH), { recursive: true });
const digestsJson = JSON.stringify(nextPayload, null, 2);
fs.writeFileSync(DIGESTS_PATH, digestsJson, "utf8");

const githubBody = {
  message: `chore(daily): sync ${date} Antigravity digest to SeijiPulse app`,
  content: Buffer.from(digestsJson, "utf8").toString("base64"),
  branch: "main",
};
if (remoteSha) githubBody.sha = remoteSha;
fs.writeFileSync(PAYLOAD_PATH, JSON.stringify(githubBody), "utf8");

console.log(`UPSERTED_DIGEST: ${date} (${normalizedDigest.topics.length} topics, word: ${word.term})`);
console.log(`GITHUB_PAYLOAD_READY: ${PAYLOAD_PATH}`);
