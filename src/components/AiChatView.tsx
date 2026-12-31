import { useState } from "react";
import { Brain, ExternalLink, Globe, KeyRound, PlusCircle, Send, Sparkles, X, Zap } from "lucide-react";
import {
  discoverBestGeminiModels,
  getSavedAiMode,
  getSavedGeminiKey,
  getSavedWebSearch,
  setSavedAiMode,
  setSavedGeminiKey,
  setSavedWebSearch,
} from "../utils/localQa";
import type { AiQualityMode, ChatContextTarget, ChatMessage, DailyDigest, DomainKey } from "../types";

interface AiChatViewProps {
  contextTarget: ChatContextTarget | null;
  onClearContext: () => void;
  latestDigest: DailyDigest | undefined;
  messages: ChatMessage[];
  onSendMessage: (question: string, aiMode: AiQualityMode, webSearch: boolean) => Promise<void>;
  sending: boolean;
  onSaveTerm: (term: string, shortDef: string, domain: DomainKey) => void;
  savedTermNames: Set<string>;
}

export function AiChatView({
  contextTarget,
  onClearContext,
  latestDigest,
  messages,
  onSendMessage,
  sending,
  onSaveTerm,
  savedTermNames,
}: AiChatViewProps) {
  const [input, setInput] = useState("");
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [keyDraft, setKeyDraft] = useState(() => getSavedGeminiKey());
  const [hasCustomKey, setHasCustomKey] = useState(() => Boolean(getSavedGeminiKey()));
  const [aiMode, setAiMode] = useState<AiQualityMode>(() => getSavedAiMode());
  const [webSearch, setWebSearch] = useState<boolean>(() => getSavedWebSearch());
  const [detectedProModel, setDetectedProModel] = useState<string>("");
  const [checkingKey, setCheckingKey] = useState(false);

  const handleModeChange = (next: AiQualityMode) => {
    setAiMode(next);
    setSavedAiMode(next);
  };

  const handleToggleWebSearch = () => {
    const next = !webSearch;
    setWebSearch(next);
    setSavedWebSearch(next);
  };

  const saveKey = async () => {
    const trimmed = keyDraft.trim();
    setSavedGeminiKey(trimmed);
    setHasCustomKey(Boolean(trimmed));
    if (trimmed) {
      setCheckingKey(true);
      try {
        const models = await discoverBestGeminiModels(trimmed);
        setDetectedProModel(models.pro[0] ?? "");
      } finally {
        setCheckingKey(false);
      }
    } else {
      setDetectedProModel("");
    }
    setShowKeyPanel(false);
  };

  const quickQuestions = contextTarget
    ? [
        "歴史的背景から今の対立構造まで深く解説して",
        "自分の生活・家計・仕事にどう波及する？",
        "海外や他分野とのつながりを例え話付きで教えて",
        "今後どんなシナリオが考えられる？",
      ]
    : [
        "今の日本政治と世界情勢を、歴史の流れ込みで深く解説して",
        "米国の関税はなぜ日本の物価や給料に関係するの？",
        "国連安保理の拒否権ってなぜ変えられないの？",
        "1989年の消費税導入から今回の食料品減税までの歴史を教えて",
      ];

  const handleSubmit = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || sending) return;
    if (!text) setInput("");
    await onSendMessage(q, aiMode, webSearch);
  };

  return (
    <div className="chat-panel">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">AI政治・世界行政コーチ</h1>
          <p className="section-desc">
            最上位 Pro モデル＋Google最新検索グラウンディングで、歴史・構造・生活影響まで深掘り解説
          </p>
        </div>
        <button
          className={`btn btn-sm ${hasCustomKey ? "btn-success" : "btn-primary"}`}
          onClick={() => setShowKeyPanel((v) => !v)}
        >
          <KeyRound size={13} />
          {hasCustomKey ? "最上位AI ON（設定変更）" : "最上位Pro AIを有効化"}
        </button>
      </div>

      {/* Mode & Web Search Strip */}
      <div
        className="card-subtle"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            className={`filter-chip ${aiMode === "pro" ? "active" : ""}`}
            onClick={() => handleModeChange("pro")}
          >
            <Brain size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
            高精度・深掘り（Pro級）
          </button>
          <button
            className={`filter-chip ${aiMode === "flash" ? "active" : ""}`}
            onClick={() => handleModeChange("flash")}
          >
            <Zap size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
            高速（Flash）
          </button>
        </div>

        <button
          className={`filter-chip ${webSearch ? "active" : ""}`}
          onClick={handleToggleWebSearch}
          title="回答前にGoogle検索で最新情報を裏付け確認します"
        >
          <Globe size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
          Google最新検索：{webSearch ? "ON" : "OFF"}
        </button>
      </div>

      {/* API Key Setup Drawer */}
      {showKeyPanel && (
        <div
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            borderColor: "rgba(56,189,248,0.45)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: "#e0f2fe" }}>
            最上位 Gemini Pro ＋ Googleリアルタイム検索の有効化（無料枠あり）
          </div>
          <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.65 }}>
            1.{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#38bdf8", fontWeight: 700 }}
            >
              Google AI Studio（APIキー取得ページ）
            </a>{" "}
            で無料の Gemini API キーを作成します。
            <br />
            2. 下に貼り付けて保存すると、あなたのアカウントで使える<strong>最新・最上位の Gemini Pro モデル</strong>を自動選択し、Google検索の裏付け付きで深く回答します（キーはこの端末のブラウザ内のみに保存され、外部サーバーへ保存されません）。
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="password"
              className="search-input"
              placeholder="AIza...（空欄で保存すると解除）"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" onClick={saveKey} disabled={checkingKey}>
              {checkingKey ? "確認中..." : "保存"}
            </button>
          </div>
          {detectedProModel && (
            <div style={{ fontSize: 11.5, color: "#6ee7b7" }}>
              検出された最上位モデル：{detectedProModel}
            </div>
          )}
        </div>
      )}

      {contextTarget && (
        <div className="chat-context-banner">
          <div>
            <div style={{ fontSize: 11, color: "#7dd3fc", fontWeight: 700 }}>
              選択中のトピックについて質問中
            </div>
            <div style={{ fontWeight: 700, color: "#f8fafc" }}>{contextTarget.title}</div>
          </div>
          <button className="btn btn-sm" onClick={onClearContext} title="トピック指定を解除">
            <X size={13} /> 解除
          </button>
        </div>
      )}

      {/* Quick Starter Chips */}
      <div className="chip-row">
        {quickQuestions.map((q) => (
          <button
            key={q}
            className="filter-chip"
            disabled={sending}
            onClick={() => handleSubmit(q)}
          >
            <Sparkles size={11} style={{ marginRight: 4, verticalAlign: "-1px" }} />
            {q}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="card" style={{ color: "#94a3b8", fontSize: 13.5, lineHeight: 1.7 }}>
            <div style={{ color: "#e2e8f0", fontWeight: 700, marginBottom: 6 }}>
              {hasCustomKey
                ? `最上位AIモード待機中（${aiMode === "pro" ? "高精度 Pro" : "高速 Flash"} / Google検索 ${webSearch ? "ON" : "OFF"}）`
                : "どんな初歩的な質問でもOKです！"}
            </div>
            {hasCustomKey
              ? "歴史的背景・制度の仕組み・国際関係・最新ニュースの裏付けまで、気になることを何でも聞いてみてください。"
              : "そのままでも内蔵知識エンジンが即答します。右上の「最上位Pro AIを有効化」から無料Gemini APIキーを設定すると、最新Gemini Pro＋Google検索のフル精度にパワーアップします。"}
            {latestDigest && (
              <div style={{ marginTop: 8, fontSize: 12, color: "#7dd3fc" }}>
                現在の最新ダイジェスト（{latestDigest.date}）の文脈を踏まえて回答します。
              </div>
            )}
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`chat-bubble ${msg.role}`}>
            {msg.role === "assistant" && msg.modelUsed && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flexWrap: "wrap",
                  marginBottom: 8,
                  fontSize: 11,
                }}
              >
                <span className="badge" style={{ background: "rgba(129,140,248,0.18)", color: "#c7d2fe" }}>
                  <Sparkles size={10} /> {msg.modelUsed}
                </span>
                {msg.usedWebSearch && (
                  <span className="badge" style={{ background: "rgba(52,211,153,0.16)", color: "#6ee7b7" }}>
                    <Globe size={10} /> Google最新検索参照
                  </span>
                )}
              </div>
            )}

            <div>{msg.content}</div>

            {msg.role === "assistant" && msg.groundingSources && msg.groundingSources.length > 0 && (
              <div
                style={{
                  marginTop: 10,
                  paddingTop: 8,
                  borderTop: "1px solid rgba(148,163,184,0.15)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                }}
              >
                {msg.groundingSources.map((src, i) => (
                  <a
                    key={i}
                    href={src.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="term-tag"
                    style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    <ExternalLink size={10} /> {src.title.slice(0, 28)}
                  </a>
                ))}
              </div>
            )}

            {msg.role === "assistant" && msg.suggestedTerms && msg.suggestedTerms.length > 0 && (
              <div
                style={{
                  marginTop: 10,
                  paddingTop: 8,
                  borderTop: "1px solid rgba(148,163,184,0.18)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                }}
              >
                {msg.suggestedTerms.map((t) => {
                  const already = savedTermNames.has(t.term);
                  return (
                    <button
                      key={t.term}
                      className={`btn btn-sm ${already ? "btn-success" : ""}`}
                      disabled={already}
                      onClick={() => onSaveTerm(t.term, t.shortDef, t.domain)}
                    >
                      <PlusCircle size={12} />
                      {already ? `保存済み：${t.term}` : `用語図鑑に追加：${t.term}`}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="chat-bubble assistant" style={{ color: "#7dd3fc" }}>
            {aiMode === "pro"
              ? "最上位モデルで背景・歴史・最新情報を深く分析しています..."
              : "背景とつながりを整理しています..."}
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        className="chat-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <input
          type="text"
          className="chat-input"
          placeholder="例：日本の国債が増え続けると最終的にどうなるの？"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
        />
        <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
          <Send size={15} /> 送信
        </button>
      </form>
    </div>
  );
}
