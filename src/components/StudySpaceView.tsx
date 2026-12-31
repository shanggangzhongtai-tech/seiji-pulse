import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Landmark,
  MessageSquareText,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { HISTORY_MILESTONES, STUDY_LESSONS, STUDY_QUIZZES } from "../data/studyData";
import type { ChatContextTarget, StudyLesson, UserProgress } from "../types";

interface StudySpaceViewProps {
  progress: UserProgress;
  onToggleLesson: (lessonId: string) => void;
  onSolveQuiz: (quizId: string) => void;
  onInspectInGraph: (nodeIds: string[]) => void;
  onAskAbout: (target: ChatContextTarget) => void;
}

type StudyMode = "lessons" | "history" | "quiz";

export function StudySpaceView({
  progress,
  onToggleLesson,
  onSolveQuiz,
  onInspectInGraph,
  onAskAbout,
}: StudySpaceViewProps) {
  const [mode, setMode] = useState<StudyMode>("lessons");
  const [chapterFilter, setChapterFilter] = useState<"すべて" | "日本政治の基本" | "世界行政の基本">("すべて");
  const [historyFilter, setHistoryFilter] = useState<"すべて" | "国内" | "国内×国際" | "国際">("すべて");
  const [speakingLessonId, setSpeakingLessonId] = useState<string | null>(null);

  // Quiz state
  const [quizCategory, setQuizCategory] = useState<"すべて" | "日本政治" | "世界行政" | "現代史">("すべて");
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);

  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  const speakLesson = (lesson: StudyLesson) => {
    if (!speechSupported) return;
    if (speakingLessonId === lesson.id) {
      window.speechSynthesis.cancel();
      setSpeakingLessonId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const text = `ステップ${lesson.stepNumber}。${lesson.title}。${lesson.analogyTitle}。${lesson.analogyBody}。押さえるポイントです。${lesson.keyPoints.join("。")}。今のニュースとのつながり。${lesson.newsConnection}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 1.2;
    const jaVoice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("ja"));
    if (jaVoice) u.voice = jaVoice;
    u.onend = () => setSpeakingLessonId(null);
    u.onerror = () => setSpeakingLessonId(null);
    setSpeakingLessonId(lesson.id);
    window.speechSynthesis.speak(u);
  };

  const filteredLessons = useMemo(
    () =>
      STUDY_LESSONS.filter((l) =>
        chapterFilter === "すべて" ? true : l.chapter === chapterFilter
      ),
    [chapterFilter]
  );

  const filteredHistory = useMemo(
    () =>
      HISTORY_MILESTONES.filter((h) =>
        historyFilter === "すべて" ? true : h.region === historyFilter
      ),
    [historyFilter]
  );

  const filteredQuizzes = useMemo(
    () =>
      STUDY_QUIZZES.filter((q) =>
        quizCategory === "すべて" ? true : q.category === quizCategory
      ),
    [quizCategory]
  );

  const activeQuiz = filteredQuizzes[quizIndex] ?? filteredQuizzes[0];

  const handleAnswer = (choiceIdx: number) => {
    if (selectedChoice !== null || !activeQuiz) return;
    setSelectedChoice(choiceIdx);
    if (choiceIdx === activeQuiz.correctIndex) {
      onSolveQuiz(activeQuiz.id);
    }
  };

  const handleNextQuiz = () => {
    setSelectedChoice(null);
    setQuizIndex((prev) => (prev + 1) % filteredQuizzes.length);
  };

  const handleSelectQuizCategory = (cat: "すべて" | "日本政治" | "世界行政" | "現代史") => {
    setQuizCategory(cat);
    setQuizIndex(0);
    setSelectedChoice(null);
  };

  const completedLessons = progress.completedLessonIds.length;
  const solvedQuizzes = progress.solvedQuizIds.length;
  const totalMasteryPct = Math.round(
    ((completedLessons + solvedQuizzes) / (STUDY_LESSONS.length + STUDY_QUIZZES.length)) * 100
  );

  return (
    <div>
      {/* Header & Progress Overview */}
      <div className="section-header">
        <div>
          <h1 className="section-title">勉強スペース（ゼロからの基礎＆現代史）</h1>
          <p className="section-desc">
            前提知識や歴史が頭に入っていなくても大丈夫。1回2分のレッスン・現代史年表・クイズで土台を作れます
          </p>
        </div>
      </div>

      {/* Study Mastery Strip */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <GraduationCap size={19} color="#38bdf8" />
            <span style={{ fontSize: 14, fontWeight: 700 }}>基礎マスター進捗：{totalMasteryPct}%</span>
          </div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            レッスン完了 {completedLessons}/{STUDY_LESSONS.length} ・ クイズ正解 {solvedQuizzes}/{STUDY_QUIZZES.length}
          </div>
        </div>
        <div className="audio-progress-track" style={{ height: 7 }}>
          <div className="audio-progress-fill" style={{ width: `${Math.max(4, totalMasteryPct)}%` }} />
        </div>
      </div>

      {/* 3 Study Pillars Switcher */}
      <div className="study-mode-tabs">
        <button
          className={`study-mode-btn ${mode === "lessons" ? "active" : ""}`}
          onClick={() => setMode("lessons")}
        >
          <BookOpen size={15} />
          <span>① 3分基礎レッスン</span>
        </button>
        <button
          className={`study-mode-btn ${mode === "history" ? "active" : ""}`}
          onClick={() => setMode("history")}
        >
          <Landmark size={15} />
          <span>② これだけ現代史</span>
        </button>
        <button
          className={`study-mode-btn ${mode === "quiz" ? "active" : ""}`}
          onClick={() => setMode("quiz")}
        >
          <HelpCircle size={15} />
          <span>③ 30秒クイズ</span>
        </button>
      </div>

      {/* MODE 1: Bite-sized Beginner Lessons */}
      {mode === "lessons" && (
        <div>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {(["すべて", "日本政治の基本", "世界行政の基本"] as const).map((ch) => (
              <button
                key={ch}
                className={`filter-chip ${chapterFilter === ch ? "active" : ""}`}
                onClick={() => setChapterFilter(ch)}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="story-grid">
            {filteredLessons.map((lesson) => {
              const done = progress.completedLessonIds.includes(lesson.id);
              const isSpeaking = speakingLessonId === lesson.id;
              return (
                <article
                  key={lesson.id}
                  className={`card ${done ? "lesson-done" : ""}`}
                  style={
                    isSpeaking
                      ? { borderColor: "#38bdf8", boxShadow: "0 0 0 2px rgba(56,189,248,0.22), var(--shadow)" }
                      : done
                        ? { borderColor: "rgba(52,211,153,0.42)" }
                        : undefined
                  }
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
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span
                        className="badge"
                        style={{
                          background:
                            lesson.chapter === "日本政治の基本"
                              ? "rgba(56,189,248,0.16)"
                              : "rgba(167,139,250,0.16)",
                          color: lesson.chapter === "日本政治の基本" ? "#7dd3fc" : "#ddd6fe",
                        }}
                      >
                        STEP {lesson.stepNumber} ・ {lesson.chapter}
                      </span>
                      <span className="badge" style={{ background: "rgba(148,163,184,0.14)", color: "#cbd5e1" }}>
                        約{lesson.readMinutes}分
                      </span>
                    </div>

                    {speechSupported && (
                      <button
                        className={`btn btn-sm ${isSpeaking ? "btn-primary" : ""}`}
                        onClick={() => speakLesson(lesson)}
                      >
                        {isSpeaking ? <Square size={12} /> : <Volume2 size={13} />}
                        {isSpeaking ? "停止" : "聴いて学ぶ"}
                      </button>
                    )}
                  </div>

                  <h2 style={{ margin: "0 0 10px", fontSize: 17, lineHeight: 1.4 }}>{lesson.title}</h2>

                  {/* Everyday Analogy Box */}
                  <div
                    className="card-subtle"
                    style={{
                      marginBottom: 10,
                      borderColor: "rgba(251,191,36,0.32)",
                      background: "rgba(251,191,36,0.07)",
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: "#fde68a", marginBottom: 3 }}>
                      イメージで理解：{lesson.analogyTitle}
                    </div>
                    <div style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.65 }}>
                      {lesson.analogyBody}
                    </div>
                  </div>

                  <ul
                    style={{
                      margin: "0 0 12px",
                      paddingLeft: 18,
                      fontSize: 13,
                      color: "#cbd5e1",
                      lineHeight: 1.75,
                    }}
                  >
                    {lesson.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>

                  <div className="insight-box life" style={{ marginBottom: 12 }}>
                    <span className="insight-label">今のニュースとのつながり</span>
                    <div>{lesson.newsConnection}</div>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      className={`btn btn-sm ${done ? "btn-success" : ""}`}
                      onClick={() => onToggleLesson(lesson.id)}
                    >
                      {done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                      {done ? "学習済み" : "わかった！完了にする"}
                    </button>
                    {lesson.relatedNodeIds.length > 0 && (
                      <button
                        className="btn btn-sm"
                        onClick={() => onInspectInGraph(lesson.relatedNodeIds)}
                      >
                        <GitBranch size={13} /> つながり図で確認
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() =>
                        onAskAbout({
                          type: "general",
                          title: `基礎レッスン：${lesson.title}`,
                          detail: `${lesson.analogyBody}\n${lesson.keyPoints.join("\n")}\nニュースとのつながり: ${lesson.newsConnection}`,
                        })
                      }
                    >
                      <MessageSquareText size={13} /> もっと簡単に質問
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: Modern History Timeline Connected to Today */}
      {mode === "history" && (
        <div>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {(["すべて", "国内", "国内×国際", "国際"] as const).map((sc) => (
              <button
                key={sc}
                className={`filter-chip ${historyFilter === sc ? "active" : ""}`}
                onClick={() => setHistoryFilter(sc)}
              >
                {sc}
              </button>
            ))}
          </div>

          <div className="card">
            <div style={{ fontSize: 13.5, color: "#cbd5e1", lineHeight: 1.65 }}>
              歴史を暗記する必要はありません。
              <strong style={{ color: "#f8fafc" }}>1945年→現在までの8つの転換点</strong>
              を押さえるだけで、「なぜ今このニュースが起きているのか」の土台が一気に頭に入ります。
            </div>

            <div className="timeline-steps">
              {filteredHistory.map((item, idx) => {
                const isLatest = item.id === "hist-2026";
                return (
                  <div key={item.id} className="timeline-step">
                    <span className={`timeline-dot ${isLatest ? "now" : idx >= 5 ? "next" : ""}`} />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                        marginBottom: 5,
                      }}
                    >
                      <span
                        className="badge"
                        style={{
                          background: isLatest ? "rgba(56,189,248,0.22)" : "rgba(251,191,36,0.16)",
                          color: isLatest ? "#7dd3fc" : "#fde68a",
                        }}
                      >
                        {item.year}
                      </span>
                      <span className="badge" style={{ background: "rgba(167,139,250,0.14)", color: "#ddd6fe" }}>
                        {item.eraTag}
                      </span>
                      <span className="badge" style={{ background: "rgba(148,163,184,0.14)", color: "#cbd5e1" }}>
                        {item.region}
                      </span>
                    </div>

                    <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6 }}>{item.title}</div>
                    <p style={{ margin: "0 0 10px", fontSize: 13, color: "#cbd5e1", lineHeight: 1.65 }}>
                      {item.whatHappened}
                    </p>

                    <div className="insight-box" style={{ marginBottom: 10 }}>
                      <span className="insight-label">いまのニュースとどう繋がっているか</span>
                      <div>{item.whyItMattersNow}</div>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {item.relatedNodeIds.length > 0 && (
                        <button
                          className="btn btn-sm"
                          onClick={() => onInspectInGraph(item.relatedNodeIds)}
                        >
                          <GitBranch size={13} /> 今の相関図で見る
                        </button>
                      )}
                      <button
                        className="btn btn-sm"
                        onClick={() =>
                          onAskAbout({
                            type: "general",
                            title: `歴史背景：${item.year} ${item.title}`,
                            detail: `${item.whatHappened}\n今とのつながり: ${item.whyItMattersNow}`,
                          })
                        }
                      >
                        <MessageSquareText size={13} /> AIに背景を聞く
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: 30-Second Interactive Quiz */}
      {mode === "quiz" && activeQuiz && (
        <div>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {(["すべて", "日本政治", "世界行政", "現代史"] as const).map((cat) => (
              <button
                key={cat}
                className={`filter-chip ${quizCategory === cat ? "active" : ""}`}
                onClick={() => handleSelectQuizCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span className="badge" style={{ background: "rgba(56,189,248,0.16)", color: "#7dd3fc" }}>
                  Q {quizIndex + 1} / {filteredQuizzes.length}
                </span>
                <span className="badge" style={{ background: "rgba(167,139,250,0.16)", color: "#ddd6fe" }}>
                  {activeQuiz.category}
                </span>
                {progress.solvedQuizIds.includes(activeQuiz.id) && (
                  <span className="badge" style={{ background: "rgba(52,211,153,0.18)", color: "#6ee7b7" }}>
                    <CheckCircle2 size={11} /> 正解済み
                  </span>
                )}
              </div>
              <button
                className="btn btn-sm"
                onClick={() => {
                  setSelectedChoice(null);
                  setQuizIndex(0);
                }}
              >
                <RotateCcw size={12} /> 最初から
              </button>
            </div>

            <h2 style={{ margin: "0 0 14px", fontSize: 16.5, lineHeight: 1.5 }}>{activeQuiz.question}</h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {activeQuiz.choices.map((choice, idx) => {
                const isSelected = selectedChoice === idx;
                const isCorrect = idx === activeQuiz.correctIndex;
                let cls = "quiz-choice";
                if (selectedChoice !== null) {
                  if (isCorrect) cls += " correct";
                  else if (isSelected) cls += " wrong";
                }
                return (
                  <button
                    key={idx}
                    className={cls}
                    disabled={selectedChoice !== null}
                    onClick={() => handleAnswer(idx)}
                  >
                    <span className="quiz-choice-num">{idx + 1}</span>
                    <span>{choice}</span>
                  </button>
                );
              })}
            </div>

            {selectedChoice !== null && (
              <div style={{ marginTop: 14 }}>
                <div
                  className={`insight-box ${selectedChoice === activeQuiz.correctIndex ? "life" : ""}`}
                  style={{ marginBottom: 12 }}
                >
                  <span className="insight-label">
                    {selectedChoice === activeQuiz.correctIndex
                      ? "正解！しっかり頭に入っています"
                      : `惜しい！正解は「${activeQuiz.choices[activeQuiz.correctIndex]}」`}
                  </span>
                  <div>{activeQuiz.explanation}</div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-primary" onClick={handleNextQuiz}>
                    次の問題へ →
                  </button>
                  <button
                    className="btn"
                    onClick={() =>
                      onAskAbout({
                        type: "general",
                        title: `クイズ解説：${activeQuiz.question}`,
                        detail: `正解: ${activeQuiz.choices[activeQuiz.correctIndex]}\n解説: ${activeQuiz.explanation}`,
                      })
                    }
                  >
                    <MessageSquareText size={14} /> AIにもう少し詳しく聞く
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
