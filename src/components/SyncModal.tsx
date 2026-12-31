import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  ExternalLink,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import type { UserProgress } from "../types";
import {
  createPairingUrl,
  DEFAULT_SYNC_CONFIG,
  saveSyncConfig,
  type SyncConfig,
} from "../utils/cloudSync";
import { getSavedGeminiKey } from "../utils/localQa";

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
  config: SyncConfig;
  syncing: boolean;
  syncError: string | null;
  progress: UserProgress;
  onConnectAndSync: (nextConfig: SyncConfig) => Promise<void>;
  onManualSync: () => Promise<void>;
  onDisconnect: () => void;
  onImportPairingText: (rawText: string) => Promise<boolean>;
}

export function SyncModal({
  open,
  onClose,
  config,
  syncing,
  syncError,
  progress,
  onConnectAndSync,
  onManualSync,
  onDisconnect,
  onImportPairingText,
}: SyncModalProps) {
  const [tokenDraft, setTokenDraft] = useState(config.githubToken);
  const [includeAutoSync, setIncludeAutoSync] = useState(true);
  const [includeGeminiKey, setIncludeGeminiKey] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [pairingUrl, setPairingUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [importDraft, setImportDraft] = useState("");
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    setTokenDraft(config.githubToken);
  }, [config.githubToken, open]);

  useEffect(() => {
    if (!open) return;
    const savedGemini = getSavedGeminiKey();
    const url = createPairingUrl({
      v: 1,
      progress,
      githubToken:
        includeAutoSync && config.provider === "github-gist" && config.githubToken
          ? config.githubToken
          : undefined,
      gistId:
        includeAutoSync && config.provider === "github-gist" && config.gistId
          ? config.gistId
          : undefined,
      geminiKey: includeGeminiKey && savedGemini ? savedGemini : undefined,
    });
    setPairingUrl(url);

    QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: "L",
      color: { dark: "#080d1a", light: "#ffffff" },
    })
      .then((dataUrl) => setQrDataUrl(dataUrl))
      .catch(() => setQrDataUrl(""));
  }, [open, progress, config, includeAutoSync, includeGeminiKey]);

  if (!open) return null;

  const isConnected = config.provider === "github-gist" && Boolean(config.githubToken);

  const handleSaveGithubSync = async () => {
    const trimmed = tokenDraft.trim();
    if (!trimmed) return;
    const nextConfig: SyncConfig = {
      ...config,
      provider: "github-gist",
      githubToken: trimmed,
    };
    saveSyncConfig(nextConfig);
    await onConnectAndSync(nextConfig);
  };

  const handleCopyLink = async () => {
    if (!pairingUrl) return;
    try {
      await navigator.clipboard.writeText(pairingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard blocked
    }
  };

  const handleImportPairing = async () => {
    setImportError(null);
    const ok = await onImportPairingText(importDraft);
    if (ok) {
      setImportDraft("");
    } else {
      setImportError("引き継ぎURLの形式が正しくありません。「引き継ぎURLをコピー」した全文を貼り付けてください。");
    }
  };

  const formattedLastSync = config.lastSyncedAt
    ? new Date(config.lastSyncedAt).toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Smartphone size={19} color="#38bdf8" />
            <h2 style={{ margin: 0, fontSize: 17 }}>iPhone・iPad・PC 学習データ連動</h2>
          </div>
          <button className="btn btn-sm" onClick={onClose} aria-label="閉じる">
            <X size={15} />
          </button>
        </div>

        {/* SECTION 1: Automatic Cloud Sync via Private GitHub Gist */}
        <div className="card-subtle" style={{ marginBottom: 14 }}>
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
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 14 }}>
              {isConnected ? <Cloud size={16} color="#34d399" /> : <CloudOff size={16} color="#94a3b8" />}
              <span>① 自動クラウド同期（完全無料・GitHub非公開保存）</span>
            </div>
            {isConnected && (
              <span className="badge" style={{ background: "rgba(52,211,153,0.16)", color: "#6ee7b7" }}>
                連動ON {formattedLastSync ? `・最終 ${formattedLastSync}` : ""}
              </span>
            )}
          </div>

          <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.6 }}>
            一度設定すると、iPhone・iPad・PC のどこでレッスン完了やクイズ・読了をしても、あなたの GitHub の
            <strong>非公開Gist（他人からは見えません）</strong>へ自動保存＆双方向マージされます。
          </p>

          {!isConnected ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
                1.{" "}
                <a
                  href="https://github.com/settings/tokens/new?scopes=gist&description=SeijiPulse+Sync"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "#38bdf8", fontWeight: 700 }}
                >
                  GitHubで「gist専用トークン」を発行 <ExternalLink size={11} style={{ verticalAlign: "-1px" }} />
                </a>
                （開いたら下の緑ボタン「Generate token」を押すだけ）
                <br />
                2. 出てきた `ghp_...` を下に貼り付けて保存してください。
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="password"
                  className="search-input"
                  placeholder="ghp_...（gist権限のみ）"
                  value={tokenDraft}
                  onChange={(e) => setTokenDraft(e.target.value)}
                />
                <button
                  className="btn btn-primary btn-sm"
                  disabled={syncing || !tokenDraft.trim()}
                  onClick={handleSaveGithubSync}
                >
                  {syncing ? "接続中..." : "自動同期ON"}
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <button className="btn btn-primary btn-sm" onClick={onManualSync} disabled={syncing}>
                <RefreshCw size={13} className={syncing ? "spin" : ""} />
                {syncing ? "同期中..." : "今すぐ同期"}
              </button>
              <button
                className="btn btn-sm"
                onClick={() => {
                  saveSyncConfig(DEFAULT_SYNC_CONFIG);
                  onDisconnect();
                }}
              >
                自動同期を解除
              </button>
              {config.gistId && (
                <span style={{ fontSize: 11, color: "#64748b" }}>
                  保存先Gist: {config.gistId.slice(0, 8)}…
                </span>
              )}
            </div>
          )}

          {syncError && (
            <div style={{ marginTop: 8, fontSize: 12, color: "#fda4af" }}>{syncError}</div>
          )}
        </div>

        {/* SECTION 2: 1-Scan QR Code Pairing for iPhone & iPad */}
        <div className="card-subtle">
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
            <QrCode size={16} color="#38bdf8" />
            <span>② iPhone・iPadへカメラで1発連動（QRコード）</span>
          </div>
          <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.6 }}>
            下のQRコードを iPhone や iPad のカメラで読み取るだけで、今の学習進捗をそのまま引き継げます。
            {isConnected && " 自動同期設定も含めて読み取れば、iPhone/iPad側での入力は一切不要です！"}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12, fontSize: 12 }}>
            {isConnected && (
              <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", color: "#e2e8f0" }}>
                <input
                  type="checkbox"
                  checked={includeAutoSync}
                  onChange={(e) => setIncludeAutoSync(e.target.checked)}
                />
                自動クラウド同期の設定も一緒に引き継ぐ（おすすめ）
              </label>
            )}
            {Boolean(getSavedGeminiKey()) && (
              <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", color: "#e2e8f0" }}>
                <input
                  type="checkbox"
                  checked={includeGeminiKey}
                  onChange={(e) => setIncludeGeminiKey(e.target.checked)}
                />
                設定済みの Gemini AI キーも一緒に引き継ぐ
              </label>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            {qrDataUrl && (
              <div
                style={{
                  background: "#ffffff",
                  padding: 8,
                  borderRadius: 12,
                  display: "inline-flex",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
                }}
              >
                <img src={qrDataUrl} alt="iPhone・iPad連動用QRコード" width={176} height={176} />
              </div>
            )}

            <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
                ・現在の記録：読了 {progress.readTopicIds.length}件 / レッスン {progress.completedLessonIds.length}件 / クイズ {progress.solvedQuizIds.length}問 / 習得用語 {progress.masteredTermIds.length}語
              </div>
              <button className="btn btn-sm" onClick={handleCopyLink}>
                {copied ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                {copied ? "引き継ぎURLをコピーしました" : "引き継ぎURLをコピー"}
              </button>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 5, fontSize: 11, color: "#94a3b8" }}>
                <ShieldCheck size={14} style={{ flexShrink: 0, marginTop: 1 }} color="#34d399" />
                <span>
                  QRコードはこの端末内だけで生成されます。キーを含む場合は、ご自身のiPhone・iPad以外には共有しないでください。
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Paste Pairing URL (for iOS Home Screen PWA isolation) */}
        <div className="card-subtle" style={{ marginTop: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 6, color: "#e2e8f0" }}>
            ③ 引き継ぎURLを貼り付けて連動（iPhone / iPad ホーム画面アプリ用）
          </div>
          <p style={{ margin: "0 0 8px", fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
            iPhone・iPadの「ホーム画面に追加」したアプリはSafariと保存領域が分かれるため、もう片方の端末からコピーした「引き継ぎURL」をここに貼るだけで確実に連動できます。
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              className="search-input"
              placeholder="https://...#pair=... を貼り付け"
              value={importDraft}
              onChange={(e) => setImportDraft(e.target.value)}
            />
            <button
              className="btn btn-primary btn-sm"
              disabled={!importDraft.trim() || syncing}
              onClick={handleImportPairing}
            >
              連動する
            </button>
          </div>
          {importError && (
            <div style={{ marginTop: 6, fontSize: 12, color: "#fda4af" }}>{importError}</div>
          )}
        </div>
      </div>
    </div>
  );
}
