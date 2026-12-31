import { useState } from "react";
import { GitBranch, MessageSquareText } from "lucide-react";
import { DOMAIN_META } from "../data/seedData";
import type { ChatContextTarget, Storyline } from "../types";

interface TimelineViewProps {
  storylines: Storyline[];
  focusedStoryId: string | null;
  onInspectInGraph: (nodeIds: string[]) => void;
  onAskAbout: (target: ChatContextTarget) => void;
}

export function TimelineView({
  storylines,
  focusedStoryId,
  onInspectInGraph,
  onAskAbout,
}: TimelineViewProps) {
  const [scopeFilter, setScopeFilter] = useState<"すべて" | "国内" | "国内×国際" | "国際">("すべて");

  const filtered = storylines.filter((s) =>
    scopeFilter === "すべて" ? true : s.scope === scopeFilter
  );

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">ニュースの流れ（ストーリー・タイムライン）</h1>
          <p className="section-desc">
            単発ニュースではなく「過去の背景 → いまの動き → 次に注目すべき予定」を1本の流れで掴めます
          </p>
        </div>
        <div className="chip-row">
          {(["すべて", "国内", "国内×国際", "国際"] as const).map((sc) => (
            <button
              key={sc}
              className={`filter-chip ${scopeFilter === sc ? "active" : ""}`}
              onClick={() => setScopeFilter(sc)}
            >
              {sc}
            </button>
          ))}
        </div>
      </div>

      <div className="story-grid">
        {filtered.map((story) => {
          const isFocused = focusedStoryId === story.id;
          return (
            <section
              key={story.id}
              className="card"
              style={
                isFocused
                  ? {
                      borderColor: "rgba(56, 189, 248, 0.65)",
                      boxShadow: "0 0 0 2px rgba(56,189,248,0.2), var(--shadow)",
                    }
                  : undefined
              }
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span className="badge" style={{ background: "rgba(148,163,184,0.16)", color: "#e2e8f0" }}>
                    {story.scope}
                  </span>
                  {story.domains.map((d) => (
                    <span
                      key={d}
                      className="badge"
                      style={{
                        color: DOMAIN_META[d].color,
                        background: DOMAIN_META[d].bg,
                        borderColor: DOMAIN_META[d].border,
                      }}
                    >
                      {DOMAIN_META[d].shortLabel}
                    </span>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {story.relatedNodeIds.length > 0 && (
                    <button
                      className="btn btn-sm"
                      onClick={() => onInspectInGraph(story.relatedNodeIds)}
                    >
                      <GitBranch size={13} /> つながり図
                    </button>
                  )}
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() =>
                      onAskAbout({
                        type: "story",
                        title: story.title,
                        detail: `${story.summary}\n${story.steps
                          .map((st) => `[${st.phase} ${st.dateLabel}] ${st.title}: ${st.detail}`)
                          .join("\n")}`,
                      })
                    }
                  >
                    <MessageSquareText size={13} /> この流れをAIに質問
                  </button>
                </div>
              </div>

              <h2 style={{ margin: "10px 0 4px", fontSize: 17.5 }}>{story.title}</h2>
              <p style={{ margin: 0, fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>
                {story.summary}
              </p>

              <div className="timeline-steps">
                {story.steps.map((step, idx) => {
                  const dotClass =
                    step.phase === "いま（直近）"
                      ? "now"
                      : step.phase === "今後の予定"
                        ? "next"
                        : "";
                  const phaseColor =
                    step.phase === "いま（直近）"
                      ? "#38bdf8"
                      : step.phase === "今後の予定"
                        ? "#fbbf24"
                        : "#94a3b8";

                  return (
                    <div key={idx} className="timeline-step">
                      <span className={`timeline-dot ${dotClass}`} />
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 4,
                          flexWrap: "wrap",
                        }}
                      >
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: phaseColor }}>
                          {step.phase}
                        </span>
                        <span style={{ fontSize: 11.5, color: "#94a3b8" }}>{step.dateLabel}</span>
                      </div>
                      <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 4 }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>
                        {step.detail}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
