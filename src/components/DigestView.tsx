import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  GitBranch,
  Headphones,
  MessageSquareText,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { DOMAIN_META } from "../data/seedData";
import { useSpeechBriefing } from "../hooks/useSpeechBriefing";
import type { ChatContextTarget, DailyDigest, DigestTopic, TopicRegion } from "../types";

interface DigestViewProps {
  digests: DailyDigest[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  readTopicIds: string[];
  onToggleRead: (topicId: string) => void;
  onInspectInGraph: (nodeIds: string[]) => void;
  onOpenStory: (storyId: string) => void;
  onAskAbout: (target: ChatContextTarget) => void;
  onRefresh: () => void;
  refreshing: boolean;
  aiAvailable: boolean;
  onLoadMoreTopics: (date: string, region: TopicRegion | "すべて") => Promise<void>;
  loadingMoreRegion: TopicRegion | "すべて" | null;
  hasGeminiKey: boolean;
}

const SPEEDS = [1.0, 1.25, 1.5, 2.0];
const REGIONS: TopicRegion[] = ["国内", "国内×国際", "国際"];

export function DigestView({
  digests,
  selectedDate,
  onSelectDate,
  readTopicIds,
  onToggleRead,
  onInspectInGraph,
  onOpenStory,
  onAskAbout,
  onRefresh,
  refreshing,
  aiAvailable,
  onLoadMoreTopics,
  loadingMoreRegion,
  hasGeminiKey,
}: DigestViewProps) {
  const [regionFilter, setRegionFilter] = useState<TopicRegion | "すべて">("すべて");
  const digest = digests.find((d) => d.date === selectedDate) ?? digests[0];
  const speech = useSpeechBriefing(digest);

  const regionCounts = useMemo(() => {
    const counts: Record<TopicRegion, number> = { 国内: 0, "国内×国際": 0, 国際: 0 };
    for (const t of digest?.topics ?? []) {
      counts[t.region] = (counts[t.region] ?? 0) + 1;
    }
    return counts;
  }, [digest]);

  const extraCounts = useMemo(() => {
    const counts: Record<TopicRegion, number> = { 国内: 0, "国内×国際": 0, 国際: 0 };
    for (const t of digest?.extraTopics ?? []) {
      counts[t.region] = (counts[t.region] ?? 0) + 1;
    }
    return counts;
  }, [digest]);

  const visibleTopics = useMemo(() => {
    const list = digest?.topics ?? [];
    if (regionFilter === "すべて") return list;
    return list.filter((t) => t.region === regionFilter);
  }, [digest, regionFilter]);

  if (!digest) {
    return <div className="card">ダイジェストを読み込んでいます...</div>;
  }

  const readCountToday = digest.topics.filter((t) => readTopicIds.includes(t.id)).length;
  const totalExtras = extraCounts["国内"] + extraCounts["国内×国際"] + extraCounts["国際"];

  const askTopic = (topic: DigestTopic) => {
    onAskAbout({
      type: "topic",
      title: topic.title,
      detail: `${topic.summary}\n背景: ${topic.structurePoint}\n生活への影響: ${topic.lifeImpact}`,
    });
  };

  return (
    <div>
      {/* Date & Refresh Toolbar */}
      <div className="section-header">
        <div>
          <h1 className="section-title">今日の1分ダイジェスト</h1>
          <p className="section-desc">
            毎晩21:00に自動更新。読了 {readCountToday}/{digest.topics.length} 件
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <div className="chip-row">
            {digests.slice(0, 7).map((d) => (
              <button
                key={d.date}
                className={`filter-chip ${d.date === digest.date ? "active" : ""}`}
                onClick={() => onSelectDate(d.date)}
              >
                {d.date.slice(5).replace("-", "/")}
              </button>
            ))}
          </div>
          <button
            className="btn btn-sm"
            onClick={onRefresh}
            disabled={refreshing}
            title={aiAvailable ? "最新RSSからAIダイジェストを生成" : "最新状態を再取得"}
          >
            <RefreshCw size={14} className={refreshing ? "spin" : ""} />
            {refreshing ? "更新中..." : "最新を取得"}
          </button>
        </div>
      </div>

      {/* Hands-free Audio Briefing Player */}
      <div className="audio-bar">
        <div className="audio-top">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Headphones size={20} color="#38bdf8" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                ながら聴きモード（耳で1〜2分インプット）
              </div>
              <div style={{ fontSize: 11.5, color: "#94a3b8" }}>
                {speech.isPlaying
                  ? `読み上げ中：${speech.activeLabel}`
                  : speech.supported
                    ? "移動・家事しながら音声で全トピック＋今日の1語を聴けます"
                    : "このブラウザは音声読み上げに非対応です"}
              </div>
            </div>
          </div>

          <div className="audio-controls">
            <button
              className={`btn btn-sm ${speech.isPlaying ? "" : "btn-primary"}`}
              onClick={speech.togglePlay}
              disabled={!speech.supported}
            >
              {speech.isPlaying ? (
                <>
                  <Square size={13} /> 停止
                </>
              ) : (
                <>
                  <Volume2 size={14} /> 聴く
                </>
              )}
            </button>
            {SPEEDS.map((s) => (
              <button
                key={s}
                className={`speed-pill ${speech.rate === s ? "active" : ""}`}
                onClick={() => speech.changeRate(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
        {speech.isPlaying && (
          <div className="audio-progress-track">
            <div className="audio-progress-fill" style={{ width: `${speech.progressPercent}%` }} />
          </div>
        )}
      </div>

      {/* Daily Headline Summary */}
      <div className="digest-hero">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
          <span className="badge" style={{ background: "rgba(56,189,248,0.16)", color: "#7dd3fc" }}>
            {digest.date}
          </span>
          <span className="badge" style={{ background: "rgba(148,163,184,0.14)", color: "#cbd5e1" }}>
            約{digest.readMinutes}分
          </span>
          {digest.generatedBy === "ai-gateway" && (
            <span className="badge" style={{ background: "rgba(167,139,250,0.18)", color: "#ddd6fe" }}>
              <Sparkles size={11} /> AI自動生成
            </span>
          )}
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45 }}>{digest.headline}</div>
      </div>

      {/* Region Filter Strip */}
      <div
        className="chip-row"
        style={{
          marginBottom: 14,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div className="chip-row">
          <button
            className={`filter-chip ${regionFilter === "すべて" ? "active" : ""}`}
            onClick={() => setRegionFilter("すべて")}
          >
            すべて（{digest.topics.length}件）
          </button>
          {REGIONS.map((reg) => (
            <button
              key={reg}
              className={`filter-chip ${regionFilter === reg ? "active" : ""}`}
              onClick={() => setRegionFilter(reg)}
            >
              {reg}（{regionCounts[reg]}件）
            </button>
          ))}
        </div>
      </div>

      {/* Curated + Expanded Topic Cards */}
      <div className="digest-grid">
        {visibleTopics.map((topic) => {
          const domain = DOMAIN_META[topic.domain];
          const isRead = readTopicIds.includes(topic.id);
          const isSpeaking = speech.activeSegmentId === topic.id;
          return (
            <article
              key={topic.id}
              className={`topic-card ${isRead ? "read" : ""} ${isSpeaking ? "speaking" : ""}`}
            >
              <div className="topic-meta">
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span
                    className="badge"
                    style={{
                      color: domain.color,
                      background: domain.bg,
                      borderColor: domain.border,
                    }}
                  >
                    {domain.shortLabel}
                  </span>
                  <span
                    className="badge"
                    style={{ background: "rgba(148,163,184,0.12)", color: "#cbd5e1" }}
                  >
                    {topic.region}
                  </span>
                </div>
                <span style={{ fontSize: 11, color: "#fbbf24", fontWeight: 700 }}>
                  重要度 {"★".repeat(topic.impactLevel)}
                </span>
              </div>

              <h2 className="topic-title">{topic.title}</h2>
              <p className="topic-summary">{topic.summary}</p>

              <div className="insight-box">
                <span className="insight-label">背景・仕組みとのつながり</span>
                <div>{topic.structurePoint}</div>
              </div>

              <div className="insight-box life">
                <span className="insight-label">私たちの生活への影響</span>
                <div>{topic.lifeImpact}</div>
              </div>

              {topic.keyTerms.length > 0 && (
                <div className="chip-row">
                  {topic.keyTerms.map((term) => (
                    <button
                      key={term}
                      className="term-tag"
                      onClick={() =>
                        onAskAbout({
                          type: "term",
                          title: `用語「${term}」`,
                          detail: `「${topic.title}」に出てきた「${term}」について分かりやすく教えてください。`,
                        })
                      }
                    >
                      #{term}
                    </button>
                  ))}
                </div>
              )}

              <div className="topic-actions">
                <button
                  className={`btn btn-sm ${isRead ? "btn-success" : ""}`}
                  onClick={() => onToggleRead(topic.id)}
                >
                  {isRead ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                  {isRead ? "読了済み" : "読了にする"}
                </button>
                {topic.relatedNodeIds.length > 0 && (
                  <button
                    className="btn btn-sm"
                    onClick={() => onInspectInGraph(topic.relatedNodeIds)}
                  >
                    <GitBranch size={14} />
                    つながり図
                  </button>
                )}
                {topic.relatedStoryId && (
                  <button
                    className="btn btn-sm"
                    onClick={() => onOpenStory(topic.relatedStoryId!)}
                  >
                    <BookOpen size={14} />
                    流れ
                  </button>
                )}
                <button className="btn btn-sm btn-primary" onClick={() => askTopic(topic)}>
                  <MessageSquareText size={14} />
                  AIに質問
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Load More Topics Panel */}
      <div
        className="card"
        style={{
          marginTop: 14,
          borderColor: "rgba(56, 189, 248, 0.28)",
          background: "linear-gradient(135deg, rgba(14,165,233,0.08), rgba(19,29,51,0.96))",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 8,
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#e0f2fe" }}>
              もっと読む（分野ごとにトピックを追加）
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
              {totalExtras > 0
                ? `この日の追加ニュースが ${totalExtras} 件あります。さらに押すとAIが最新ニュースを追加で調べて増やします。`
                : hasGeminiKey
                  ? "ボタンを押すとAIが既出と重複しない最新ニュースを調べてこの日に追加します。"
                  : "AI質問タブでGemini APIキーを設定すると、ここから無制限に追加トピックを増やせます。"}
            </div>
          </div>
        </div>

        <div className="chip-row">
          {REGIONS.map((reg) => {
            const extraN = extraCounts[reg];
            const isBusy = loadingMoreRegion === reg;
            return (
              <button
                key={reg}
                className="btn btn-sm"
                disabled={loadingMoreRegion !== null}
                onClick={() => onLoadMoreTopics(digest.date, reg)}
              >
                {isBusy ? (
                  <RefreshCw size={13} className="spin" />
                ) : extraN > 0 ? (
                  <Plus size={13} />
                ) : (
                  <Sparkles size={13} />
                )}
                {isBusy
                  ? `${reg}を取得中...`
                  : extraN > 0
                    ? `${reg}を追加（+${extraN}）`
                    : `${reg}をAIで追加`}
              </button>
            );
          })}
          <button
            className="btn btn-sm btn-primary"
            disabled={loadingMoreRegion !== null}
            onClick={() => onLoadMoreTopics(digest.date, "すべて")}
          >
            {loadingMoreRegion === "すべて" ? (
              <RefreshCw size={13} className="spin" />
            ) : (
              <Plus size={13} />
            )}
            {loadingMoreRegion === "すべて"
              ? "3分野を追加中..."
              : totalExtras > 0
                ? `3分野まとめて追加（+${totalExtras}）`
                : "3分野まとめてAI追加（+3）"}
          </button>
        </div>
      </div>

      {/* Word of the Day */}
      <div
        className="card"
        style={{
          marginTop: 16,
          borderColor: "rgba(251, 191, 36, 0.35)",
          background: "linear-gradient(135deg, rgba(251,191,36,0.09), rgba(19,29,51,0.96))",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 6,
          }}
        >
          <span className="badge" style={{ background: "rgba(251,191,36,0.18)", color: "#fde68a" }}>
            今日の1語（30秒で知識ストック）
          </span>
          <button
            className="btn btn-sm"
            onClick={() =>
              onAskAbout({
                type: "term",
                title: digest.wordOfTheDay.term,
                detail: `${digest.wordOfTheDay.shortDef} ${digest.wordOfTheDay.detail}`,
              })
            }
          >
            <MessageSquareText size={13} /> 例え話で深掘り
          </button>
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
          {digest.wordOfTheDay.term}{" "}
          {digest.wordOfTheDay.reading && (
            <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
              （{digest.wordOfTheDay.reading}）
            </span>
          )}
        </div>
        <div style={{ fontSize: 13.5, color: "#fde68a", fontWeight: 600, marginBottom: 6 }}>
          {digest.wordOfTheDay.shortDef}
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1", lineHeight: 1.65 }}>
          {digest.wordOfTheDay.detail}
        </p>
      </div>
    </div>
  );
}
