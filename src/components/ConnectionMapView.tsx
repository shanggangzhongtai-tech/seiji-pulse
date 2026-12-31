import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpLeft, MessageSquareText, RotateCcw } from "lucide-react";
import { DOMAIN_META } from "../data/seedData";
import type { ChatContextTarget, DailyDigest, DomainKey, GraphEdge, GraphNode } from "../types";

interface ConnectionMapViewProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  digests: DailyDigest[];
  highlightedNodeIds: string[];
  onClearHighlight: () => void;
  onAskAbout: (target: ChatContextTarget) => void;
}

export function ConnectionMapView({
  nodes,
  edges,
  digests,
  highlightedNodeIds,
  onClearHighlight,
  onAskAbout,
}: ConnectionMapViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    highlightedNodeIds[0] ?? nodes[0]?.id ?? ""
  );
  const [domainFilter, setDomainFilter] = useState<DomainKey | "all">("all");

  const activeNodeId =
    nodes.some((n) => n.id === selectedNodeId) ? selectedNodeId : highlightedNodeIds[0] ?? nodes[0]?.id;

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === activeNodeId),
    [nodes, activeNodeId]
  );

  const incomingEdges = useMemo(
    () => edges.filter((e) => e.to === activeNodeId),
    [edges, activeNodeId]
  );

  const outgoingEdges = useMemo(
    () => edges.filter((e) => e.from === activeNodeId),
    [edges, activeNodeId]
  );

  const connectedIds = useMemo(() => {
    const set = new Set<string>(highlightedNodeIds);
    if (activeNodeId) set.add(activeNodeId);
    for (const e of incomingEdges) set.add(e.from);
    for (const e of outgoingEdges) set.add(e.to);
    return set;
  }, [activeNodeId, incomingEdges, outgoingEdges, highlightedNodeIds]);

  const relatedTopics = useMemo(() => {
    if (!activeNodeId) return [];
    return digests
      .flatMap((d) => d.topics.map((t) => ({ ...t, date: d.date })))
      .filter((t) => t.relatedNodeIds.includes(activeNodeId))
      .slice(0, 3);
  }, [digests, activeNodeId]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const handleSelectNode = (id: string) => {
    setSelectedNodeId(id);
    if (highlightedNodeIds.length > 0) onClearHighlight();
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">国内・国外・他分野のつながりマップ</h1>
          <p className="section-desc">
            ノードをタップすると「何が原因で（上流）」「どこに波及するか（下流）」がひと目で分かります
          </p>
        </div>
        {highlightedNodeIds.length > 0 && (
          <button className="btn btn-sm" onClick={onClearHighlight}>
            <RotateCcw size={13} /> ハイライト解除
          </button>
        )}
      </div>

      {/* Domain Filters */}
      <div className="chip-row" style={{ marginBottom: 14 }}>
        <button
          className={`filter-chip ${domainFilter === "all" ? "active" : ""}`}
          onClick={() => setDomainFilter("all")}
        >
          全分野を表示
        </button>
        {(Object.keys(DOMAIN_META) as DomainKey[]).map((key) => (
          <button
            key={key}
            className={`filter-chip ${domainFilter === key ? "active" : ""}`}
            onClick={() => setDomainFilter(key)}
            style={
              domainFilter === key
                ? {
                    borderColor: DOMAIN_META[key].border,
                    background: DOMAIN_META[key].bg,
                    color: DOMAIN_META[key].color,
                  }
                : undefined
            }
          >
            ● {DOMAIN_META[key].shortLabel}
          </button>
        ))}
      </div>

      <div className="graph-layout">
        {/* Interactive SVG Graph */}
        <div className="graph-canvas-wrap">
          <div className="graph-legend">
            <span>左：国際・世界行政の動き → 中央：貿易・エネルギー → 右下：日本政治・私たちの生活</span>
            <span>ノードをタップして探索</span>
          </div>
          <svg
            viewBox="0 0 1000 560"
            className="graph-svg"
            role="img"
            aria-label="国内・国外・他分野の因果関係マップ"
          >
            <defs>
              <marker id="arrow-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(148,163,184,0.45)" />
              </marker>
              <marker id="arrow-in" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
              </marker>
              <marker id="arrow-out" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
              </marker>
            </defs>

            {/* Zone backdrop guides */}
            <rect x="18" y="20" width="500" height="520" rx="18" fill="rgba(167,139,250,0.04)" stroke="rgba(167,139,250,0.12)" strokeDasharray="6 6" />
            <text x="34" y="44" fill="#a78bfa" fontSize="13" fontWeight="700" opacity="0.75">
              国際・世界行政 / 外交・貿易
            </text>

            <rect x="536" y="20" width="446" height="520" rx="18" fill="rgba(56,189,248,0.04)" stroke="rgba(56,189,248,0.12)" strokeDasharray="6 6" />
            <text x="552" y="44" fill="#38bdf8" fontSize="13" fontWeight="700" opacity="0.75">
              日本政治・企業・私たちの生活
            </text>

            {/* Edges */}
            {edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;

              const isIncoming = edge.to === activeNodeId;
              const isOutgoing = edge.from === activeNodeId;
              const isActive = isIncoming || isOutgoing;

              // Shorten line ends slightly so arrow sits cleanly near node boundary
              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const dist = Math.hypot(dx, dy) || 1;
              const padStart = 58;
              const padEnd = 64;
              const x1 = from.x + (dx / dist) * padStart;
              const y1 = from.y + (dy / dist) * padStart;
              const x2 = to.x - (dx / dist) * padEnd;
              const y2 = to.y - (dy / dist) * padEnd;
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2 - 16;

              const stroke = isIncoming
                ? "#fbbf24"
                : isOutgoing
                  ? "#34d399"
                  : "rgba(148, 163, 184, 0.28)";

              return (
                <g key={edge.id} className="graph-edge-path" opacity={isActive ? 1 : 0.35}>
                  <path
                    d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isActive ? 3 : 1.7}
                    markerEnd={
                      isIncoming
                        ? "url(#arrow-in)"
                        : isOutgoing
                          ? "url(#arrow-out)"
                          : "url(#arrow-muted)"
                    }
                  />
                  {isActive && (
                    <g transform={`translate(${mx}, ${my})`}>
                      <rect
                        x="-68"
                        y="-12"
                        width="136"
                        height="22"
                        rx="6"
                        fill="#0b1120"
                        stroke={stroke}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const meta = DOMAIN_META[node.domain];
              const isSelected = node.id === activeNodeId;
              const isConnected = connectedIds.has(node.id);
              const matchesDomain = domainFilter === "all" || node.domain === domainFilter;
              const dimmed = (!isConnected && domainFilter === "all") || !matchesDomain;

              return (
                <g
                  key={node.id}
                  className="graph-node-group"
                  transform={`translate(${node.x}, ${node.y})`}
                  opacity={dimmed ? 0.32 : 1}
                  onClick={() => handleSelectNode(node.id)}
                >
                  {isSelected && (
                    <rect
                      x="-96"
                      y="-31"
                      width="192"
                      height="62"
                      rx="16"
                      fill="none"
                      stroke={meta.color}
                      strokeWidth="2.5"
                      opacity="0.65"
                    />
                  )}
                  <rect
                    x="-90"
                    y="-25"
                    width="180"
                    height="50"
                    rx="13"
                    fill={isSelected ? "#182744" : "#111b30"}
                    stroke={isSelected ? meta.color : meta.border}
                    strokeWidth={isSelected ? 2.4 : 1.5}
                  />
                  <circle cx="-74" cy="-9" r="4.5" fill={meta.color} />
                  <text x="-64" y="-5" fill={meta.color} fontSize="10.5" fontWeight="700">
                    {meta.shortLabel}
                  </text>
                  <text x="0" y="13" textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontWeight="700">
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Inspector */}
        {selectedNode && (
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <span
                className="badge"
                style={{
                  color: DOMAIN_META[selectedNode.domain].color,
                  background: DOMAIN_META[selectedNode.domain].bg,
                  borderColor: DOMAIN_META[selectedNode.domain].border,
                }}
              >
                {DOMAIN_META[selectedNode.domain].label}
              </span>
              <span className="badge" style={{ background: "rgba(148,163,184,0.14)", color: "#cbd5e1" }}>
                {selectedNode.region}
              </span>
            </div>

            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>{selectedNode.label}</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "#e2e8f0", lineHeight: 1.6 }}>
                {selectedNode.summary}
              </p>
            </div>

            <div className="card-subtle" style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.6 }}>
              <strong style={{ color: "#38bdf8" }}>仕組み：</strong>
              {selectedNode.mechanism}
            </div>

            {/* Upstream Causes */}
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#fbbf24",
                  marginBottom: 6,
                }}
              >
                <ArrowUpLeft size={14} /> どこから影響を受けているか（原因・背景）
              </div>
              {incomingEdges.length === 0 ? (
                <div style={{ fontSize: 12, color: "#64748b" }}>このマップ上では起点となる動きです</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {incomingEdges.map((edge) => {
                    const src = nodeMap.get(edge.from);
                    if (!src) return null;
                    return (
                      <button
                        key={edge.id}
                        className="flow-link-btn"
                        onClick={() => handleSelectNode(src.id)}
                      >
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: "#fde68a" }}>
                          {src.label} → {edge.label}
                        </div>
                        <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 2 }}>
                          {edge.explanation}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Downstream Effects */}
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#34d399",
                  marginBottom: 6,
                }}
              >
                <ArrowDownRight size={14} /> どこへ波及するか（影響・つながり先）
              </div>
              {outgoingEdges.length === 0 ? (
                <div style={{ fontSize: 12, color: "#64748b" }}>最終的な生活・市場への合流ポイントです</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {outgoingEdges.map((edge) => {
                    const dst = nodeMap.get(edge.to);
                    if (!dst) return null;
                    return (
                      <button
                        key={edge.id}
                        className="flow-link-btn"
                        onClick={() => handleSelectNode(dst.id)}
                      >
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: "#6ee7b7" }}>
                          {edge.label} → {dst.label}
                        </div>
                        <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 2 }}>
                          {edge.explanation}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {relatedTopics.length > 0 && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6 }}>
                  関連する最新ダイジェスト
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {relatedTopics.map((t) => (
                    <div key={t.id} className="card-subtle" style={{ fontSize: 12, color: "#e2e8f0" }}>
                      <span style={{ color: "#38bdf8", fontWeight: 700, marginRight: 6 }}>
                        [{t.date.slice(5)}]
                      </span>
                      {t.title}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              className="btn btn-primary"
              onClick={() =>
                onAskAbout({
                  type: "node",
                  title: `「${selectedNode.label}」のつながり`,
                  detail: `${selectedNode.summary}\n仕組み: ${selectedNode.mechanism}\n上流: ${incomingEdges
                    .map((e) => `${nodeMap.get(e.from)?.label}(${e.label})`)
                    .join("、")}\n下流: ${outgoingEdges
                    .map((e) => `${nodeMap.get(e.to)?.label}(${e.label})`)
                    .join("、")}`,
                })
              }
            >
              <MessageSquareText size={15} /> このつながりをAIに質問する
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
