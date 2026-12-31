import { useState } from "react";
import { KeyRound, PlusCircle, Send, Sparkles, X } from "lucide-react";
import { getSavedGeminiKey, setSavedGeminiKey } from "../utils/localQa";
import type { ChatContextTarget, ChatMessage, DailyDigest, DomainKey } from "../types";

interface AiChatViewProps {
  contextTarget: ChatContextTarget | null;
  onClearContext: () => void;
  latestDigest: DailyDigest | undefined;
  messages: ChatMessage[];
  onSendMessage: (question: string) => Promise<void>;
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

  const saveKey = () => {
    setSavedGeminiKey(keyDraft);
    setHasCustomKey(Boolean(keyDraft.trim()));
    setShowKeyPanel(false);
  };

  const quickQuestions = contextTarget
    ? [
        "30秒で超わかりやすく言い換えて",
        "自分の生活や家計にどう影響する？",
        "海外や他分野とのつながりを教えて",
        "今後どう動く可能性が高い？",
      ]
    : [
        "今の日本政治で一番大事な動きを30秒で教えて",
        "米国の関税はなぜ日本の物価や給料に関係するの？",
        "国連安保理の拒否権ってなぜなくならないの？",
        "当初予算と補正予算の違いを身近な例で教えて",
      ];

  const handleSubmit = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || sending) return;
    if (!text) setInput("");
    await onSendMessage(q);
  };

  return (
    <div className="chat-panel">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">AI政治・世界行政コーチ</h1>
          <p className="section-desc">
            ニュースを見なくても大丈夫。気になる用語・背景・生活への影響をその場で30秒解説
          </p>
        </div>
        <button
          className={`btn btn-sm ${hasCustomKey ? "btn-success" : ""}`}
          onClick={() => setShowKeyPanel((v) => !v)}
          title="GitHub Pages上でも自由質問AIを有効化したい場合にGemini APIキーを設定できます"
        >
          <KeyRound size={13} /> {hasCustomKey ? "Gemini直結 ON" : "AIキー設定（任意）"}
        </button>
      </div>

      {showKeyPanel && (
        <div className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.5 }}>
            通常は内蔵の知識ベース解説エンジン（またはNetlify AI Gateway）で動作します。GitHub Pages上で自由なAI対話をしたい場合、Google AI Studio の無料 Gemini API キーをこのブラウザ内だけに保存できます（外部へは送信されません）。
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="password"
              className="search-input"
              placeholder="AIza...（空欄で保存すると解除）"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" onClick={saveKey}>
              保存
            </button>
          </div>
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
              どんな初歩的な質問でもOKです！
            </div>
            上のワンタップ質問を押すか、下から自由に質問してみてください。
            {latestDigest && (
              <div style={{ marginTop: 8, fontSize: 12, color: "#7dd3fc" }}>
                現在の最新ダイジェスト（{latestDigest.date}）の文脈を踏まえて回答します。
              </div>
            )}
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`chat-bubble ${msg.role}`}>
            <div>{msg.content}</div>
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
            背景とつながりを整理しています...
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
          placeholder="例：これって円安や物価にどう影響する？"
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
