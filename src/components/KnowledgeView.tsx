import { useMemo, useState } from "react";
import { CheckCircle2, Circle, Layers, MessageSquareText, Search } from "lucide-react";
import { DOMAIN_META } from "../data/seedData";
import type {
  ChatContextTarget,
  DailyDigest,
  DomainKey,
  FoundationCard,
  GlossaryTerm,
  UserProgress,
} from "../types";

interface KnowledgeViewProps {
  digests: DailyDigest[];
  glossary: GlossaryTerm[];
  foundations: FoundationCard[];
  progress: UserProgress;
  streakDays: number;
  onToggleMastered: (termId: string) => void;
  onAskAbout: (target: ChatContextTarget) => void;
}

export function KnowledgeView({
  digests,
  glossary,
  foundations,
  progress,
  streakDays,
  onToggleMastered,
  onAskAbout,
}: KnowledgeViewProps) {
  const [subTab, setSubTab] = useState<"glossary" | "foundations">("glossary");
  const [query, setQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState<DomainKey | "all">("all");

  const mergedGlossary = useMemo(() => {
    const map = new Map<string, GlossaryTerm>();
    for (const item of [...progress.customTerms, ...glossary]) {
      if (!map.has(item.term)) map.set(item.term, item);
    }
    return Array.from(map.values());
  }, [glossary, progress.customTerms]);

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedGlossary.filter((g) => {
      if (domainFilter !== "all" && g.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.shortDef.toLowerCase().includes(q) ||
        g.detail.toLowerCase().includes(q)
      );
    });
  }, [mergedGlossary, query, domainFilter]);

  const domainCounts = useMemo(() => {
    const counts: Record<DomainKey, number> = {
      "japan-politics": 0,
      "world-governance": 0,
      "economy-trade": 0,
      security: 0,
      "daily-life": 0,
      "tech-energy": 0,
    };
    const readSet = new Set(progress.readTopicIds);
    for (const d of digests) {
      for (const t of d.topics) {
        if (readSet.has(t.id)) counts[t.domain] += 1;
      }
    }
    return counts;
  }, [digests, progress.readTopicIds]);

  const maxCount = Math.max(1, ...Object.values(domainCounts));

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">知識ログ＆自動用語図鑑</h1>
          <p className="section-desc">
            毎日1分の読了・AI質問から、あなたの政治・世界行政の知識ストックが自動で積み上がります
          </p>
        </div>
      </div>

      {/* Personal Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{streakDays}日</div>
          <div className="stat-label">連続インプット</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{progress.readTopicIds.length}件</div>
          <div className="stat-label">読了トピック</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {progress.masteredTermIds.length}/{mergedGlossary.length}
          </div>
          <div className="stat-label">習得した用語</div>
        </div>
      </div>

      {/* Domain Balance Bar */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
          分野別インプットバランス（読了トピック）
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
          {(Object.keys(DOMAIN_META) as DomainKey[]).map((key) => {
            const meta = DOMAIN_META[key];
            const val = domainCounts[key];
            const pct = Math.round((val / maxCount) * 100);
            return (
              <div key={key}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                  <span style={{ color: meta.color, fontWeight: 700 }}>{meta.shortLabel}</span>
                  <span style={{ color: "#94a3b8" }}>{val}件</span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: "rgba(148,163,184,0.16)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${val === 0 ? 6 : pct}%`,
                      height: "100%",
                      background: meta.color,
                      opacity: val === 0 ? 0.25 : 0.9,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="chip-row" style={{ marginBottom: 14 }}>
        <button
          className={`filter-chip ${subTab === "glossary" ? "active" : ""}`}
          onClick={() => setSubTab("glossary")}
        >
          自動用語図鑑（{mergedGlossary.length}語）
        </button>
        <button
          className={`filter-chip ${subTab === "foundations" ? "active" : ""}`}
          onClick={() => setSubTab("foundations")}
        >
          <Layers size={12} style={{ marginRight: 4, verticalAlign: "-1px" }} />
          基礎の型チートシート
        </button>
      </div>

      {subTab === "glossary" ? (
        <div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
            <div style={{ position: "relative" }}>
              <Search
                size={15}
                color="#64748b"
                style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
              />
              <input
                type="text"
                className="search-input"
                style={{ paddingLeft: 36 }}
                placeholder="用語やキーワードで検索（例：USTR、予算、拒否権）"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="chip-row">
              <button
                className={`filter-chip ${domainFilter === "all" ? "active" : ""}`}
                onClick={() => setDomainFilter("all")}
              >
                すべて
              </button>
              {(Object.keys(DOMAIN_META) as DomainKey[]).map((key) => (
                <button
                  key={key}
                  className={`filter-chip ${domainFilter === key ? "active" : ""}`}
                  onClick={() => setDomainFilter(key)}
                >
                  {DOMAIN_META[key].shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="glossary-grid">
            {filteredGlossary.map((item) => {
              const meta = DOMAIN_META[item.domain];
              const mastered = progress.masteredTermIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="card"
                  style={mastered ? { borderColor: "rgba(52,211,153,0.4)" } : undefined}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <span
                      className="badge"
                      style={{ color: meta.color, background: meta.bg, borderColor: meta.border }}
                    >
                      {meta.shortLabel}
                    </span>
                    <span style={{ fontSize: 11, color: "#64748b" }}>{item.addedDate}</span>
                  </div>
                  <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 4 }}>
                    {item.term}
                    {item.reading && (
                      <span style={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 500, marginLeft: 6 }}>
                        ({item.reading})
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 600, marginBottom: 6 }}>
                    {item.shortDef}
                  </div>
                  <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "#94a3b8", lineHeight: 1.6 }}>
                    {item.detail}
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      className={`btn btn-sm ${mastered ? "btn-success" : ""}`}
                      onClick={() => onToggleMastered(item.id)}
                    >
                      {mastered ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                      {mastered ? "覚えた！" : "覚えたにする"}
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() =>
                        onAskAbout({
                          type: "term",
                          title: item.term,
                          detail: `${item.shortDef} ${item.detail}`,
                        })
                      }
                    >
                      <MessageSquareText size={13} /> もっと詳しく聞く
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="story-grid">
          {foundations.map((card) => (
            <div key={card.id} className="card">
              <span
                className="badge"
                style={{
                  background: "rgba(56,189,248,0.14)",
                  color: "#7dd3fc",
                  marginBottom: 8,
                }}
              >
                {card.category}
              </span>
              <h2 style={{ margin: "0 0 6px", fontSize: 17 }}>{card.title}</h2>
              <p style={{ margin: "0 0 10px", fontSize: 13.5, color: "#fde68a", fontWeight: 600 }}>
                {card.oneLiner}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, color: "#cbd5e1", fontSize: 13, lineHeight: 1.75 }}>
                {card.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
