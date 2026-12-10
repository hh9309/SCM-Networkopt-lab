import React, { useRef, useState } from 'react';
import {
  GlobalSlicers,
  NetworkEdge,
  NetworkNode,
  NodeTier,
  OptimizationResult,
  TransportMode,
} from '../types/supplyChain';
import { MODE_LABELS, TIER_LABELS } from './GlobalSlicerBar';

interface NetworkTopologyCanvasProps {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  slicers: GlobalSlicers;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  highlightPathEdgeIds?: string[];
  highlightPathNodeIds?: string[];
  onSelectNode: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
  onMoveNode?: (id: string, x: number, y: number) => void;
  unitName: string;
  heightClass?: string;
}

const TIER_COLUMNS: { tier: NodeTier; label: string; xStart: number; xEnd: number }[] = [
  { tier: 'supplier', label: '01 上游供应商', xStart: 20, xEnd: 185 },
  { tier: 'plant', label: '02 制造工厂', xStart: 205, xEnd: 395 },
  { tier: 'rdc', label: '03 区域中心 RDC', xStart: 415, xEnd: 615 },
  { tier: 'warehouse', label: '04 仓储节点', xStart: 635, xEnd: 810 },
  { tier: 'customer', label: '05 终端客户', xStart: 830, xEnd: 985 },
];

const TIER_COLORS: Record<NodeTier, { fill: string; stroke: string; badge: string }> = {
  supplier: { fill: '#F0FDFA', stroke: '#0F766E', badge: '#0F766E' },
  plant: { fill: '#EFF6FF', stroke: '#1D4ED8', badge: '#1D4ED8' },
  rdc: { fill: '#F8FAFC', stroke: '#334155', badge: '#334155' },
  warehouse: { fill: '#FEFCE8', stroke: '#A16207', badge: '#A16207' },
  customer: { fill: '#F1F5F9', stroke: '#475569', badge: '#475569' },
};

const MODE_COLORS: Record<TransportMode, string> = {
  road: '#0F766E',
  rail: '#2563EB',
  sea_air: '#7C3AED',
};

export const NetworkTopologyCanvas: React.FC<NetworkTopologyCanvasProps> = ({
  nodes,
  edges,
  result,
  slicers,
  selectedNodeId,
  selectedEdgeId,
  highlightPathEdgeIds = [],
  highlightPathNodeIds = [],
  onSelectNode,
  onSelectEdge,
  onMoveNode,
  unitName,
  heightClass = 'h-[470px]',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<NetworkEdge | null>(null);

  const nodeMap = new Map<string, NetworkNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const maxFlow = Math.max(
    1,
    ...edges.map((e) => result.edgeFlows[e.id] || 0)
  );

  const nodeMatchesSlicer = (n: NetworkNode): boolean => {
    if (!slicers.tiers.includes(n.tier)) return false;
    if (!slicers.regions.includes(n.region)) return false;
    if (slicers.searchQuery.trim()) {
      const q = slicers.searchQuery.trim().toLowerCase();
      if (!n.name.toLowerCase().includes(q) && !n.code.toLowerCase().includes(q)) return false;
    }
    const util = result.nodeUtilizations[n.id] || 0;
    if (slicers.statusFilter === 'active' && (!n.isOpen || n.disrupted)) return false;
    if (slicers.statusFilter === 'candidate' && !n.isCandidate) return false;
    if (slicers.statusFilter === 'bottleneck' && util < 0.88) return false;
    if (slicers.statusFilter === 'disrupted' && !n.disrupted) return false;
    return true;
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !onMoveNode || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(45, Math.min(955, ((e.clientX - rect.left) / rect.width) * 1000));
    const y = Math.max(55, Math.min(525, ((e.clientY - rect.top) / rect.height) * 560));
    onMoveNode(draggingId, Math.round(x), Math.round(y));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  return (
    <div className="relative bg-white border border-slate-200/90 rounded-xl overflow-hidden">
      {/* Legend header strip */}
      <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 bg-slate-50/50">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-medium text-slate-700">网络拓扑交互视图</span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#0F766E] inline-block" /> 公路干线
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#2563EB] inline-block" /> 铁路班列
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#7C3AED] inline-block" /> 海运/空运
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" /> 高负荷预警 (≥88%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-red-500 inline-block" /> 中断链路
          </span>
        </div>
        <span className="text-slate-400">支持拖拽节点调整位置 · 点击节点或连线查看参数</span>
      </div>

      <div className={`w-full ${heightClass} relative select-none bg-[#FAFBFD]`}>
        <svg
          ref={svgRef}
          viewBox="0 0 1000 560"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={(e) => {
            if (e.target === svgRef.current) {
              onSelectNode(null);
              onSelectEdge(null);
            }
          }}
        >
          <defs>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0F766E" />
            </marker>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="4.5"
              markerHeight="4.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#CBD5E1" />
            </marker>
            <marker
              id="arrow-warn"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#D97706" />
            </marker>
          </defs>

          {/* Subtle Tier Columns */}
          {TIER_COLUMNS.map((col) => {
            const tierVisible = slicers.tiers.includes(col.tier);
            return (
              <g key={col.tier} opacity={tierVisible ? 1 : 0.35}>
                <rect
                  x={col.xStart}
                  y={14}
                  width={col.xEnd - col.xStart}
                  height={532}
                  rx={10}
                  fill="#FFFFFF"
                  fillOpacity={0.55}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
                <text
                  x={(col.xStart + col.xEnd) / 2}
                  y={36}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#64748B"
                >
                  {col.label}
                </text>
              </g>
            );
          })}

          {/* Edges */}
          {edges.map((edge) => {
            const src = nodeMap.get(edge.source);
            const tgt = nodeMap.get(edge.target);
            if (!src || !tgt) return null;

            const flow = result.edgeFlows[edge.id] || 0;
            const util = edge.capacity > 0 ? flow / edge.capacity : 0;
            const isModeMatched = slicers.modes.includes(edge.mode);
            const isNodeMatched = nodeMatchesSlicer(src) || nodeMatchesSlicer(tgt);
            const isHighlighted = highlightPathEdgeIds.includes(edge.id);
            const isSelected = selectedEdgeId === edge.id;

            const midX = (src.x + tgt.x) / 2;
            const d = `M ${src.x + 28} ${src.y} C ${midX} ${src.y}, ${midX} ${tgt.y}, ${tgt.x - 28} ${tgt.y}`;

            let strokeColor = flow > 0 ? MODE_COLORS[edge.mode] : '#CBD5E1';
            if (edge.disrupted) strokeColor = '#DC2626';
            else if (util >= 0.88 && flow > 0) strokeColor = '#D97706';
            if (isHighlighted) strokeColor = '#0F766E';
            if (isSelected) strokeColor = '#0F172A';

            const strokeWidth = isHighlighted
              ? 3.8
              : flow > 0
              ? Math.max(1.8, Math.min(5.2, 1.4 + (flow / maxFlow) * 3.8))
              : 1.1;

            const opacity =
              highlightPathEdgeIds.length > 0
                ? isHighlighted
                  ? 0.95
                  : 0.16
                : isModeMatched && isNodeMatched
                ? flow > 0 || edge.disrupted
                  ? 0.88
                  : 0.42
                : 0.12;

            return (
              <g
                key={edge.id}
                opacity={opacity}
                className="cursor-pointer"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onSelectEdge(edge.id);
                  onSelectNode(null);
                }}
                onMouseEnter={() => setHoveredEdge(edge)}
                onMouseLeave={() => setHoveredEdge(null)}
              >
                {/* Hit area */}
                <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                {/* Base edge */}
                <path
                  d={d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={edge.disrupted ? '5 4' : flow > 0 ? '8 4' : undefined}
                  className={flow > 0 && !edge.disrupted ? 'animate-flow-edge' : undefined}
                  markerEnd={
                    edge.disrupted
                      ? undefined
                      : util >= 0.88 && flow > 0
                      ? 'url(#arrow-warn)'
                      : flow > 0
                      ? 'url(#arrow-active)'
                      : 'url(#arrow-muted)'
                  }
                />
                {/* Flow label pill-free clean text on active edges */}
                {flow > 0 && !edge.disrupted && (
                  <g transform={`translate(${midX}, ${(src.y + tgt.y) / 2 - 6})`}>
                    <rect
                      x={-22}
                      y={-9}
                      width={44}
                      height={15}
                      rx={4}
                      fill="#FFFFFF"
                      fillOpacity={0.92}
                      stroke={strokeColor}
                      strokeOpacity={0.35}
                      strokeWidth={0.8}
                    />
                    <text
                      x={0}
                      y={1.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                      fill={strokeColor}
                    >
                      {flow}
                    </text>
                  </g>
                )}
                {edge.disrupted && (
                  <text
                    x={midX}
                    y={(src.y + tgt.y) / 2 - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#DC2626"
                  >
                    中断
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const matched = nodeMatchesSlicer(node);
            const throughput = result.nodeThroughputs[node.id] || 0;
            const util = result.nodeUtilizations[node.id] || 0;
            const isSelected = selectedNodeId === node.id;
            const isPathHighlight =
              highlightPathNodeIds.length === 0 || highlightPathNodeIds.includes(node.id);
            const colors = TIER_COLORS[node.tier];

            let borderStroke = colors.stroke;
            if (!node.isOpen) borderStroke = '#94A3B8';
            if (util >= 0.88 && node.isOpen && node.tier !== 'customer') borderStroke = '#D97706';
            if (node.disrupted) borderStroke = '#DC2626';
            if (isSelected) borderStroke = '#0F766E';

            const opacity = matched && isPathHighlight ? (node.isOpen ? 1 : 0.55) : 0.22;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                opacity={opacity}
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(ev) => {
                  ev.stopPropagation();
                  onSelectNode(node.id);
                  onSelectEdge(null);
                  if (onMoveNode) setDraggingId(node.id);
                }}
              >
                {/* Selection Halo */}
                {isSelected && (
                  <rect
                    x={-48}
                    y={-28}
                    width={96}
                    height={56}
                    rx={12}
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth={2}
                    strokeDasharray="3 2"
                  />
                )}

                {/* Node Card */}
                <rect
                  x={-44}
                  y={-24}
                  width={88}
                  height={48}
                  rx={8}
                  fill={node.disrupted ? '#FEF2F2' : node.isOpen ? '#FFFFFF' : '#F8FAFC'}
                  stroke={borderStroke}
                  strokeWidth={isSelected ? 2 : 1.3}
                  strokeDasharray={!node.isOpen ? '4 3' : undefined}
                />

                {/* Top color indicator bar inside node (clean thin top rule) */}
                <rect
                  x={-44}
                  y={-24}
                  width={88}
                  height={4}
                  rx={2}
                  fill={node.disrupted ? '#DC2626' : !node.isOpen ? '#CBD5E1' : colors.badge}
                />

                {/* Node Code & Status */}
                <text
                  x={-36}
                  y={-7}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={node.disrupted ? '#DC2626' : colors.badge}
                >
                  {node.code}
                </text>

                <text
                  x={36}
                  y={-7}
                  textAnchor="end"
                  fontSize="8.5"
                  fontWeight="500"
                  fill={node.disrupted ? '#DC2626' : !node.isOpen ? '#94A3B8' : util >= 0.88 && node.tier !== 'customer' ? '#D97706' : '#64748B'}
                >
                  {node.disrupted
                    ? '中断'
                    : !node.isOpen
                    ? '未启用'
                    : node.tier === 'customer'
                    ? `${Math.round(node.demand)}需`
                    : `${Math.round(util * 100)}%`}
                </text>

                {/* Node Name */}
                <text
                  x={0}
                  y={7}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="#1E293B"
                >
                  {node.name.length > 7 ? `${node.name.slice(0, 7)}…` : node.name}
                </text>

                {/* Flow Metric */}
                <text
                  x={0}
                  y={19}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#64748B"
                >
                  {node.tier === 'customer'
                    ? `实达 ${throughput} ${unitName}`
                    : `流量 ${throughput}/${node.tier === 'supplier' ? node.supply : node.capacity}`}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Edge Tooltip */}
        {hoveredEdge && (
          <div className="pointer-events-none absolute bottom-3 left-3 bg-slate-900/95 text-white px-3.5 py-2.5 rounded-lg text-xs shadow-lg border border-slate-700/80 max-w-xs">
            <div className="font-medium mb-1">
              {nodeMap.get(hoveredEdge.source)?.name} → {nodeMap.get(hoveredEdge.target)?.name}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-slate-300 font-mono tabular-nums text-[11px]">
              <span>方式: {MODE_LABELS[hoveredEdge.mode]}</span>
              <span>距离: {hoveredEdge.distanceKm} km</span>
              <span>流量: {result.edgeFlows[hoveredEdge.id] || 0} / {hoveredEdge.capacity}</span>
              <span>时效: {hoveredEdge.transitDays} 天</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
