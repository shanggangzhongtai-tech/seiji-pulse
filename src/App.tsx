import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookMarked,
  Cloud,
  CloudOff,
  Download,
  Flame,
  GitBranch,
  GraduationCap,
  History,
  MessageSquareText,
  Newspaper,
  RefreshCw,
} from "lucide-react";
import { AiChatView } from "./components/AiChatView";
import { ConnectionMapView } from "./components/ConnectionMapView";
import { DigestView } from "./components/DigestView";
import { KnowledgeView } from "./components/KnowledgeView";
import { StudySpaceView } from "./components/StudySpaceView";
import { SyncModal } from "./components/SyncModal";
import { TimelineView } from "./components/TimelineView";
import { SEED_DATA } from "./data/seedData";
import { useProgress } from "./hooks/useProgress";
import {
  DEFAULT_SYNC_CONFIG,
  loadSyncConfig,
  parsePairingFromHash,
  saveSyncConfig,
  syncWithCloud,
  type SyncConfig,
} from "./utils/cloudSync";
import {
  answerWithKnowledgeEngine,
  askGeminiDirectly,
  getSavedGeminiKey,
  setSavedGeminiKey,
} from "./utils/localQa";
import type { AiQualityMode, AppDataPayload, ChatContextTarget, ChatMessage, DomainKey, GroundingSource } from "./types";

type TabKey = "digest" | "graph" | "timeline" | "chat" | "knowledge" | "study";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

const NAV_ITEMS: Array<{ key: TabKey; label: string; shortLabel: string; icon: typeof Newspaper }> = [
  { key: "digest", label: "今日の1分", shortLabel: "今日", icon: Newspaper },
  { key: "graph", label: "つながり図", shortLabel: "つながり", icon: GitBranch },
  { key: "timeline", label: "流れ", shortLabel: "流れ", icon: History },
  { key: "chat", label: "AI質問", shortLabel: "AI質問", icon: MessageSquareText },
  { key: "knowledge", label: "用語・知識", shortLabel: "用語", icon: BookMarked },
  { key: "study", label: "勉強", shortLabel: "勉強", icon: GraduationCap },
];

export default function App() {
  const [tab, setTab] = useState<TabKey>("digest");
  const [data, setData] = useState<AppDataPayload>(SEED_DATA);
  const [selectedDate, setSelectedDate] = useState<string>(SEED_DATA.digests[0].date);
  const [refreshing, setRefreshing] = useState(false);
  const [highlightedNodeIds, setHighlightedNodeIds] = useState<string[]>([]);
  const [focusedStoryId, setFocusedStoryId] = useState<string | null>(null);
  const [chatContext, setChatContext] = useState<ChatContextTarget | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sendingChat, setSendingChat] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() => loadSyncConfig());
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const skipNextAutoPushRef = useRef(false);

  const {
    progress,
    streakDays,
    toggleReadTopic,
    toggleMasteredTerm,
    addCustomTerm,
    toggleCompletedLesson,
    markQuizSolved,
    mergeRemoteProgress,
  } = useProgress();

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const syncConfigRef = useRef(syncConfig);
  syncConfigRef.current = syncConfig;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4200);
  }, []);

  const runCloudSync = useCallback(
    async (overrideConfig?: SyncConfig, silent = true) => {
      const activeCfg = overrideConfig ?? syncConfigRef.current;
      if (activeCfg.provider === "none") return;
      setSyncing(true);
      setSyncError(null);
      try {
        const { merged, updatedConfig } = await syncWithCloud(activeCfg, progressRef.current);
        skipNextAutoPushRef.current = true;
        mergeRemoteProgress(merged);
        setSyncConfig(updatedConfig);
        if (!silent) showToast("クラウドと同期しました（iPhone・iPad・PC連動OK）");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "同期に失敗しました";
        setSyncError(msg);
        if (!silent) showToast(msg);
      } finally {
        setSyncing(false);
      }
    },
    [mergeRemoteProgress, showToast]
  );

  const applyPairingBundle = useCallback(
    async (bundle: NonNullable<ReturnType<typeof parsePairingFromHash>>) => {
      skipNextAutoPushRef.current = true;
      mergeRemoteProgress(bundle.progress);
      if (bundle.geminiKey) {
        setSavedGeminiKey(bundle.geminiKey);
      }
      if (bundle.githubToken) {
        const nextCfg: SyncConfig = {
          ...loadSyncConfig(),
          provider: "github-gist",
          githubToken: bundle.githubToken,
          gistId: bundle.gistId ?? "",
        };
        saveSyncConfig(nextCfg);
        setSyncConfig(nextCfg);
        showToast("端末連動が完了しました！学習記録・自動同期・AI設定を引き継ぎました");
        await runCloudSync(nextCfg, true);
      } else {
        showToast("学習記録を引き継ぎました！");
      }
    },
    [mergeRemoteProgress, runCloudSync, showToast]
  );

  // Receive QR / Pairing URL handoff (#pair=...) on iPhone, iPad, or PC
  useEffect(() => {
    const bundle = parsePairingFromHash(window.location.hash);
    if (!bundle) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    applyPairingBundle(bundle);
  }, [applyPairingBundle]);

  // Pull latest cloud progress on startup and whenever returning to the app on iPhone/iPad
  useEffect(() => {
    if (syncConfig.provider !== "none") {
      runCloudSync(syncConfig, true);
    }
    const onVisible = () => {
      if (document.visibilityState === "visible" && syncConfigRef.current.provider !== "none") {
        runCloudSync(syncConfigRef.current, true);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [syncConfig.provider, runCloudSync]);

  // Auto-push whenever study progress changes (debounced 1.2s)
  useEffect(() => {
    if (syncConfig.provider === "none") return;
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      runCloudSync(syncConfigRef.current, true);
    }, 1200);
    return () => clearTimeout(timer);
  }, [progress, syncConfig.provider, runCloudSync]);

  // Load persisted data from Netlify Blobs via /api/digest
  useEffect(() => {
    let active = true;
    fetch("/api/digest")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: AppDataPayload | null) => {
        if (!active || !payload?.digests?.length) return;
        setData(payload);
        setSelectedDate(payload.digests[0].date);
      })
      .catch(() => {
        // Offline or static preview: keep SEED_DATA cleanly
      });
    return () => {
      active = false;
    };
  }, []);

  // Capture PWA install prompt on Android/Desktop Chrome
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleRefreshDigest = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/digest", { method: "POST" });
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        showToast("最新公開版のダイジェストを表示中です（GitHub Pages版）");
        return;
      }
      const payload = (await res.json()) as AppDataPayload & { notice?: string; error?: string };
      if (payload.digests?.length) {
        setData(payload);
        setSelectedDate(payload.digests[0].date);
      }
      if (payload.error) {
        showToast(payload.error);
      } else if (payload.notice) {
        showToast(payload.notice);
      } else {
        showToast("最新データを読み込みました");
      }
    } catch {
      showToast("最新公開版のダイジェストを表示しています");
    } finally {
      setRefreshing(false);
    }
  };

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSelectTab = useCallback(
    (nextTab: TabKey) => {
      setTab(nextTab);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleInspectInGraph = (nodeIds: string[]) => {
    setHighlightedNodeIds(nodeIds);
    handleSelectTab("graph");
  };

  const handleOpenStory = (storyId: string) => {
    setFocusedStoryId(storyId);
    handleSelectTab("timeline");
  };

  const handleAskAbout = (target: ChatContextTarget) => {
    setChatContext(target);
    handleSelectTab("chat");
  };

  const handleSendMessage = async (
    question: string,
    aiMode: AiQualityMode,
    webSearch: boolean
  ) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: question,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSendingChat(true);

    const latestDigest = data.digests[0];
    const digestOverview = latestDigest
      ? `${latestDigest.date}: ${latestDigest.headline} / ${latestDigest.topics
          .map((t) => t.title)
          .join("、")}`
      : "";

    const compactHistory = nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          contextTitle: chatContext?.title,
          contextDetail: chatContext?.detail,
          history: compactHistory,
          digestOverview,
          aiMode,
          webSearch,
        }),
      });
      const contentType = res.headers.get("content-type") ?? "";
      if (res.ok && contentType.includes("application/json")) {
        const json = (await res.json()) as {
          answer?: string;
          suggestedTerms?: Array<{ term: string; shortDef: string; domain: DomainKey }>;
          groundingSources?: GroundingSource[];
          model?: string;
          usedWebSearch?: boolean;
          error?: string;
          aiAvailable?: boolean;
        };
        if (json.answer && json.aiAvailable !== false) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: json.answer!,
              timestamp: new Date().toISOString(),
              suggestedTerms: json.suggestedTerms ?? [],
              groundingSources: json.groundingSources ?? [],
              modelUsed: json.model ?? "Netlify AI Gateway",
              usedWebSearch: json.usedWebSearch,
            },
          ]);
          return;
        }
      }

      const savedKey = getSavedGeminiKey();
      let fallbackResult;
      if (savedKey) {
        try {
          fallbackResult = await askGeminiDirectly(
            savedKey,
            question,
            chatContext,
            digestOverview,
            compactHistory,
            aiMode,
            webSearch
          );
        } catch (err) {
          showToast(
            `Gemini API呼び出しに失敗したため内蔵解説を表示しました（${err instanceof Error ? err.message.slice(0, 60) : "エラー"}）`
          );
          fallbackResult = answerWithKnowledgeEngine(question, chatContext, data);
        }
      } else {
        fallbackResult = answerWithKnowledgeEngine(question, chatContext, data);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: fallbackResult.answer,
          timestamp: new Date().toISOString(),
          suggestedTerms: fallbackResult.suggestedTerms,
          groundingSources: fallbackResult.groundingSources,
          modelUsed: fallbackResult.modelUsed,
          usedWebSearch: fallbackResult.usedWebSearch,
        },
      ]);
    } catch {
      const localResult = answerWithKnowledgeEngine(question, chatContext, data);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: localResult.answer,
          timestamp: new Date().toISOString(),
          suggestedTerms: localResult.suggestedTerms,
          modelUsed: localResult.modelUsed,
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  const savedTermNames = useMemo(() => {
    const names = new Set<string>();
    for (const g of data.glossary) names.add(g.term);
    for (const g of progress.customTerms) names.add(g.term);
    return names;
  }, [data.glossary, progress.customTerms]);

  const handleSaveTerm = (term: string, shortDef: string, domain: DomainKey) => {
    addCustomTerm(term, shortDef, domain);
    showToast(`「${term}」を用語図鑑に追加しました`);
  };

  return (
    <div className="app-shell">
      {/* Sticky Header */}
      <header className="top-header">
        <div className="top-header-inner">
          <div
            className="brand"
            role="button"
            tabIndex={0}
            style={{ cursor: "pointer" }}
            onClick={() => handleSelectTab("digest")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleSelectTab("digest");
            }}
          >
            <img src="./icon-192.png" alt="政経パルス" className="brand-icon" />
            <div>
              <div className="brand-title">政経パルス</div>
              <div className="brand-sub">1分で分かる日本政治・世界行政</div>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="メインナビゲーション">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  className={`nav-pill ${tab === item.key ? "active" : ""}`}
                  onClick={() => handleSelectTab(item.key)}
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="header-actions">
            {installPrompt && (
              <button className="install-btn" onClick={handleInstallPwa}>
                <Download size={13} /> アプリ追加
              </button>
            )}
            <button
              className={`sync-chip ${syncConfig.provider !== "none" ? "connected" : ""}`}
              onClick={() => setSyncOpen(true)}
              title="iPhone・iPad・PCの学習データを連動"
            >
              {syncing ? (
                <RefreshCw size={12} className="spin" />
              ) : syncConfig.provider !== "none" ? (
                <Cloud size={13} />
              ) : (
                <CloudOff size={13} />
              )}
              <span>{syncing ? "同期中" : syncConfig.provider !== "none" ? "同期ON" : "同期"}</span>
            </button>
            <span className="streak-chip" title="連続学習日数">
              <Flame size={13} /> {streakDays}日
            </span>
          </div>
        </div>
      </header>

      {toast && <div className="toast">{toast}</div>}

      {/* Main Content */}
      <main className="main-container">
        {tab === "digest" && (
          <DigestView
            digests={data.digests}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            readTopicIds={progress.readTopicIds}
            onToggleRead={toggleReadTopic}
            onInspectInGraph={handleInspectInGraph}
            onOpenStory={handleOpenStory}
            onAskAbout={handleAskAbout}
            onRefresh={handleRefreshDigest}
            refreshing={refreshing}
            aiAvailable={Boolean(data.aiAvailable)}
          />
        )}

        {tab === "graph" && (
          <ConnectionMapView
            nodes={data.graph.nodes}
            edges={data.graph.edges}
            digests={data.digests}
            highlightedNodeIds={highlightedNodeIds}
            onClearHighlight={() => setHighlightedNodeIds([])}
            onAskAbout={handleAskAbout}
          />
        )}

        {tab === "timeline" && (
          <TimelineView
            storylines={data.storylines}
            focusedStoryId={focusedStoryId}
            onInspectInGraph={handleInspectInGraph}
            onAskAbout={handleAskAbout}
          />
        )}

        {tab === "chat" && (
          <AiChatView
            contextTarget={chatContext}
            onClearContext={() => setChatContext(null)}
            latestDigest={data.digests[0]}
            messages={messages}
            onSendMessage={handleSendMessage}
            sending={sendingChat}
            onSaveTerm={handleSaveTerm}
            savedTermNames={savedTermNames}
          />
        )}

        {tab === "knowledge" && (
          <KnowledgeView
            digests={data.digests}
            glossary={data.glossary}
            foundations={data.foundations}
            progress={progress}
            streakDays={streakDays}
            onToggleMastered={toggleMasteredTerm}
            onAskAbout={handleAskAbout}
          />
        )}

        {tab === "study" && (
          <StudySpaceView
            progress={progress}
            onToggleLesson={toggleCompletedLesson}
            onSolveQuiz={markQuizSolved}
            onInspectInGraph={handleInspectInGraph}
            onAskAbout={handleAskAbout}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav" aria-label="モバイルナビゲーション">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              className={`bottom-nav-btn ${tab === item.key ? "active" : ""}`}
              onClick={() => handleSelectTab(item.key)}
            >
              <Icon size={18} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <SyncModal
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        config={syncConfig}
        syncing={syncing}
        syncError={syncError}
        progress={progress}
        onConnectAndSync={async (nextCfg) => {
          setSyncConfig(nextCfg);
          await runCloudSync(nextCfg, false);
        }}
        onManualSync={() => runCloudSync(syncConfig, false)}
        onDisconnect={() => {
          setSyncConfig(DEFAULT_SYNC_CONFIG);
          setSyncError(null);
          showToast("自動クラウド同期を解除しました");
        }}
        onImportPairingText={async (rawText) => {
          const trimmed = rawText.trim();
          const idx = trimmed.indexOf("#pair=");
          const hash = idx >= 0 ? trimmed.slice(idx) : trimmed.startsWith("pair=") ? `#${trimmed}` : `#pair=${trimmed}`;
          const bundle = parsePairingFromHash(hash);
          if (!bundle) return false;
          await applyPairingBundle(bundle);
          return true;
        }}
      />
    </div>
  );
}
