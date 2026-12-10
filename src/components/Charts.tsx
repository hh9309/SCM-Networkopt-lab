import React, { useState } from 'react';
import {
  ConvergencePoint,
  FacilityCurvePoint,
  NetworkEdge,
  NetworkNode,
  NodeTier,
  OptimizationResult,
  ParetoPoint,
  ScenarioSnapshot,
  TransportMode,
} from '../types/supplyChain';

/**
 * 1. Cost Breakdown Donut Chart
 */
export const CostDonutChart: React.FC<{ result: OptimizationResult }> = ({ result }) => {
  const segments = [
    { label: '采购成本', value: result.procurementCost, color: '#0F766E' },
    { label: '制造与操作', value: result.productionCost, color: '#0284C7' },
    { label: '固定建设', value: result.fixedFacilityCost, color: '#475569' },
    { label: '干线运输', value: result.transportCost, color: '#D97706' },
    { label: '库存持有', value: result.inventoryCost, color: '#7C3AED' },
  ];

  const total = Math.max(0.01, segments.reduce((s, x) => s + x.value, 0));
  const r = 56;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#F1F5F9" strokeWidth="18" />
          {segments.map((seg) => {
            const pct = seg.value / total;
            const dash = pct * c;
            const el = (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-slate-400">总成本(万元)</span>
          <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
            {result.totalCost.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg) => {
          const pct = ((seg.value / total) * 100).toFixed(1);
          return (
            <div key={seg.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-slate-600">{seg.label}</span>
              </div>
              <div className="flex items-center gap-3 font-mono tabular-nums">
                <span className="text-slate-900 font-medium">{seg.value.toFixed(2)} 万</span>
                <span className="text-slate-400 w-11 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 2. Facility Location Trade-off Elbow Curve (p = 1..K)
 */
export const FacilityTradeoffChart: React.FC<{ curve: FacilityCurvePoint[]; currentOpenCount: number }> = ({
  curve,
  currentOpenCount,
}) => {
  if (curve.length === 0) {
    return <div className="text-xs text-slate-400 py-8 text-center">暂无候选设施曲线数据</div>;
  }

  const maxCost = Math.max(...curve.map((d) => d.totalCost), 1) * 1.1;
  const minCost = Math.min(...curve.map((d) => Math.min(d.fixedCost, d.transportAndOpCost))) * 0.85;
  const w = 520;
  const h = 210;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 30;

  const xPos = (i: number) =>
    curve.length === 1 ? w / 2 : padL + (i / (curve.length - 1)) * (w - padL - padR);
  const yPos = (val: number) =>
    h - padB - ((val - minCost) / Math.max(1, maxCost - minCost)) * (h - padT - padB);

  const linePath = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(v).toFixed(1)}`).join(' ');

  const bestPoint = curve.reduce((best, cur) => (cur.totalCost < best.totalCost ? cur : best), curve[0]);

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52">
        {/* Horizontal grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const val = minCost + t * (maxCost - minCost);
          const y = yPos(val);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#94A3B8"
              >
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {/* Lines */}
        <path d={linePath(curve.map((c) => c.totalCost))} fill="none" stroke="#0F766E" strokeWidth="2.4" />
        <path
          d={linePath(curve.map((c) => c.fixedCost))}
          fill="none"
          stroke="#64748B"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <path
          d={linePath(curve.map((c) => c.transportAndOpCost))}
          fill="none"
          stroke="#D97706"
          strokeWidth="1.8"
        />

        {/* Points */}
        {curve.map((pt, i) => {
          const x = xPos(i);
          const y = yPos(pt.totalCost);
          const isBest = pt.facilityCount === bestPoint.facilityCount;
          const isCurr = pt.facilityCount === currentOpenCount;
          return (
            <g key={pt.facilityCount}>
              <circle
                cx={x}
                cy={y}
                r={isBest ? 5 : 3.5}
                fill={isBest ? '#0F766E' : '#FFFFFF'}
                stroke="#0F766E"
                strokeWidth="2"
              />
              {isCurr && (
                <circle cx={x} cy={y} r={8} fill="none" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="2 2" />
              )}
              <text
                x={x}
                y={h - 10}
                textAnchor="middle"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fill={isBest ? '#0F766E' : '#64748B'}
                fontWeight={isBest ? '700' : '400'}
              >
                p={pt.facilityCount}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#0F766E] inline-block" /> 总成本
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#D97706] inline-block" /> 变动与运输成本
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-500 inline-block" /> 固定建设成本
          </span>
        </div>
        <span className="font-mono tabular-nums text-teal-700 font-medium">
          最优开仓数 p*={bestPoint.facilityCount} (总成本 {bestPoint.totalCost.toFixed(1)} 万元)
        </span>
      </div>
    </div>
  );
};

/**
 * 3. Node Capacity Utilization Horizontal Bars
 */
export const CapacityUtilizationChart: React.FC<{
  items: { code: string; name: string; utilization: number; throughput: number; capacity: number }[];
}> = ({ items }) => {
  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const pct = Math.min(100, Math.round(item.utilization * 100));
        const isWarn = pct >= 88;
        const barColor = pct >= 98 ? '#DC2626' : isWarn ? '#D97706' : '#0F766E';
        return (
          <div key={item.code} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[11px] font-semibold text-slate-500 w-10 shrink-0">
                  {item.code}
                </span>
                <span className="text-slate-700 truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
                <span className="text-slate-400">
                  {item.throughput}/{item.capacity}
                </span>
                <span
                  className="font-semibold w-10 text-right"
                  style={{ color: barColor }}
                >
                  {pct}%
                </span>
              </div>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden relative">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: barColor }}
              />
              {/* 88% warning marker */}
              <div className="absolute top-0 bottom-0 left-[88%] w-px bg-amber-400/70" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 4. Solver Convergence Chart (Upper Bound vs Lower Bound)
 */
export const ConvergenceChart: React.FC<{ history: ConvergencePoint[] }> = ({ history }) => {
  if (history.length === 0) return null;
  const w = 480;
  const h = 180;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 26;

  const allVals = history.flatMap((p) => [p.upperBound, p.lowerBound]);
  const maxV = Math.max(...allVals) * 1.03;
  const minV = Math.min(...allVals) * 0.97;

  const xPos = (i: number) => padL + (i / Math.max(1, history.length - 1)) * (w - padL - padR);
  const yPos = (v: number) => h - padB - ((v - minV) / Math.max(1, maxV - minV)) * (h - padT - padB);

  const upperPath = history
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.upperBound).toFixed(1)}`)
    .join(' ');
  const lowerPath = history
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.lowerBound).toFixed(1)}`)
    .join(' ');

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
        {[0, 0.5, 1].map((t) => {
          const val = minV + t * (maxV - minV);
          const y = yPos(val);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#94A3B8"
              >
                {Math.round(val)}
              </text>
            </g>
          );
        })}
        <path d={upperPath} fill="none" stroke="#0F766E" strokeWidth="2.2" />
        <path d={lowerPath} fill="none" stroke="#64748B" strokeWidth="1.8" strokeDasharray="4 3" />
        {history.map((p, i) => (
          <g key={p.iter}>
            <circle cx={xPos(i)} cy={yPos(p.upperBound)} r={3} fill="#0F766E" />
            <text
              x={xPos(i)}
              y={h - 8}
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              fill="#64748B"
            >
              {p.iter}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex items-center gap-5 text-xs text-slate-500 pt-1">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#0F766E] inline-block" /> 目标函数上界 (可行解)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-500 inline-block" /> 对偶松弛下界 (LP Bound)
        </span>
      </div>
    </div>
  );
};

/**
 * 5. Multi-Echelon Inventory Sawtooth & Service Level Curve
 */
export const ServiceLevelCurveChart: React.FC<{
  currentSl: number;
  baseInventoryCost: number;
}> = ({ currentSl, baseInventoryCost }) => {
  const points = [0.90, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 0.995].map((sl) => {
    const zMap: Record<number, number> = {
      0.9: 1.28,
      0.92: 1.41,
      0.94: 1.55,
      0.95: 1.645,
      0.96: 1.75,
      0.97: 1.88,
      0.98: 2.05,
      0.99: 2.33,
      0.995: 2.58,
    };
    const factor = (zMap[sl] || 1.65) / 1.645;
    return {
      sl,
      cost: Number((baseInventoryCost * factor).toFixed(2)),
    };
  });

  const w = 480;
  const h = 180;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const maxC = Math.max(...points.map((p) => p.cost), 1) * 1.1;
  const minC = Math.min(...points.map((p) => p.cost)) * 0.85;

  const xPos = (i: number) => padL + (i / (points.length - 1)) * (w - padL - padR);
  const yPos = (v: number) => h - padB - ((v - minC) / Math.max(1, maxC - minC)) * (h - padT - padB);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.cost).toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
      {[0, 0.5, 1].map((t) => {
        const val = minC + t * (maxC - minC);
        const y = yPos(val);
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" />
            <text
              x={padL - 6}
              y={y + 3}
              textAnchor="end"
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              fill="#94A3B8"
            >
              {val.toFixed(0)}
            </text>
          </g>
        );
      })}
      <path d={path} fill="none" stroke="#7C3AED" strokeWidth="2.2" />
      {points.map((p, i) => {
        const isNear = Math.abs(p.sl - currentSl) < 0.006;
        return (
          <g key={p.sl}>
            <circle
              cx={xPos(i)}
              cy={yPos(p.cost)}
              r={isNear ? 5 : 3}
              fill={isNear ? '#7C3AED' : '#FFFFFF'}
              stroke="#7C3AED"
              strokeWidth="1.8"
            />
            <text
              x={xPos(i)}
              y={h - 8}
              textAnchor="middle"
              fontSize="9"
              fontFamily="IBM Plex Mono, monospace"
              fill={isNear ? '#7C3AED' : '#64748B'}
              fontWeight={isNear ? '700' : '400'}
            >
              {(p.sl * 100).toFixed(1)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * 6. Scenario Snapshots Grouped Comparison Bar Chart
 */
export const ScenarioComparisonChart: React.FC<{ snapshots: ScenarioSnapshot[] }> = ({ snapshots }) => {
  if (snapshots.length === 0) return null;
  const maxVal = Math.max(...snapshots.map((s) => s.totalCost), 1);

  return (
    <div className="space-y-3">
      {snapshots.map((snap) => {
        const pctFixed = (snap.fixedFacilityCost / maxVal) * 100;
        const pctTrans = (snap.transportCost / maxVal) * 100;
        const pctInv = (snap.inventoryCost / maxVal) * 100;
        const pctOther = Math.max(
          0,
          ((snap.totalCost - snap.fixedFacilityCost - snap.transportCost - snap.inventoryCost) / maxVal) * 100
        );

        return (
          <div key={snap.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-800">{snap.name}</span>
                <span className="text-slate-400">· 满足率 {snap.fillRate}%</span>
              </div>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {snap.totalCost.toFixed(1)} 万元
              </span>
            </div>
            <div className="h-3.5 bg-slate-100 rounded-md overflow-hidden flex">
              <div style={{ width: `${pctOther}%` }} className="bg-teal-700" title="采购与生产" />
              <div style={{ width: `${pctFixed}%` }} className="bg-slate-600" title="固定建设" />
              <div style={{ width: `${pctTrans}%` }} className="bg-amber-500" title="运输成本" />
              <div style={{ width: `${pctInv}%` }} className="bg-violet-600" title="库存持有" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 7. Multi-Echelon Supply Chain Sankey Flow Diagram
 */
export const SankeyFlowChart: React.FC<{
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  unitName: string;
}> = ({ nodes, edges, result, unitName }) => {
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);

  const tiers: { key: NodeTier; label: string; color: string }[] = [
    { key: 'supplier', label: '供应商', color: '#0F766E' },
    { key: 'plant', label: '制造工厂', color: '#0284C7' },
    { key: 'rdc', label: '区域中心', color: '#334155' },
    { key: 'warehouse', label: '仓储节点', color: '#D97706' },
    { key: 'customer', label: '终端客户', color: '#475569' },
  ];

  const w = 920;
  const h = 320;
  const colX = [56, 256, 460, 664, 864];
  const nodeW = 16;
  const topPad = 34;
  const bottomPad = 18;
  const usableH = h - topPad - bottomPad;

  const nodePos = new Map<string, { x: number; y: number; h: number; color: string; node: NetworkNode }>();
  const outOffset = new Map<string, number>();
  const inOffset = new Map<string, number>();

  tiers.forEach((tier, colIdx) => {
    const activeNodes = nodes.filter(
      (n) => n.tier === tier.key && n.isOpen && !n.disrupted && (result.nodeThroughputs[n.id] || 0) > 0
    );
    const totalTp = Math.max(
      1,
      activeNodes.reduce((s, n) => s + (result.nodeThroughputs[n.id] || 0), 0)
    );
    const gap = 10;
    const availH = Math.max(60, usableH - Math.max(0, activeNodes.length - 1) * gap);
    let curY = topPad;

    activeNodes.forEach((n) => {
      const tp = result.nodeThroughputs[n.id] || 0;
      const nh = Math.max(14, (tp / totalTp) * availH);
      nodePos.set(n.id, { x: colX[colIdx], y: curY, h: nh, color: tier.color, node: n });
      outOffset.set(n.id, curY);
      inOffset.set(n.id, curY);
      curY += nh + gap;
    });
  });

  const activeEdges = edges
    .filter((e) => (result.edgeFlows[e.id] || 0) > 0 && nodePos.has(e.source) && nodePos.has(e.target))
    .sort((a, b) => (nodePos.get(a.target)!.y - nodePos.get(b.target)!.y));

  // Precompute outgoing/incoming sums to scale ribbon thickness cleanly within node height
  const nodeOutSum = new Map<string, number>();
  const nodeInSum = new Map<string, number>();
  activeEdges.forEach((e) => {
    const fl = result.edgeFlows[e.id] || 0;
    nodeOutSum.set(e.source, (nodeOutSum.get(e.source) || 0) + fl);
    nodeInSum.set(e.target, (nodeInSum.get(e.target) || 0) + fl);
  });

  const hoveredEdge = activeEdges.find((e) => e.id === hoveredEdgeId) || null;

  return (
    <div className="space-y-2">
      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[680px] h-72">
          {tiers.map((t, idx) => (
            <text
              key={t.key}
              x={colX[idx] + nodeW / 2}
              y={18}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#64748B"
            >
              {t.label}
            </text>
          ))}

          {/* Ribbons */}
          {activeEdges.map((e) => {
            const fl = result.edgeFlows[e.id] || 0;
            const srcBox = nodePos.get(e.source)!;
            const tgtBox = nodePos.get(e.target)!;

            const srcTotal = Math.max(1, nodeOutSum.get(e.source) || fl);
            const tgtTotal = Math.max(1, nodeInSum.get(e.target) || fl);

            const hSrc = (fl / srcTotal) * srcBox.h;
            const hTgt = (fl / tgtTotal) * tgtBox.h;

            const y0 = outOffset.get(e.source) ?? srcBox.y;
            const y1 = inOffset.get(e.target) ?? tgtBox.y;
            outOffset.set(e.source, y0 + hSrc);
            inOffset.set(e.target, y1 + hTgt);

            const x0 = srcBox.x + nodeW;
            const x1 = tgtBox.x;
            const mx = (x0 + x1) / 2;

            const d = `M ${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1} L ${x1} ${y1 + hTgt} C ${mx} ${y1 + hTgt}, ${mx} ${y0 + hSrc}, ${x0} ${y0 + hSrc} Z`;
            const isHov = hoveredEdgeId === e.id;

            return (
              <path
                key={e.id}
                d={d}
                fill={srcBox.color}
                fillOpacity={hoveredEdgeId ? (isHov ? 0.65 : 0.12) : 0.28}
                stroke={isHov ? srcBox.color : 'none'}
                strokeWidth={1}
                className="transition-opacity cursor-pointer"
                onMouseEnter={() => setHoveredEdgeId(e.id)}
                onMouseLeave={() => setHoveredEdgeId(null)}
              />
            );
          })}

          {/* Nodes */}
          {Array.from(nodePos.values()).map((item) => {
            const tp = result.nodeThroughputs[item.node.id] || 0;
            const isLeft = item.node.tier === 'supplier' || item.node.tier === 'plant';
            return (
              <g key={item.node.id}>
                <rect
                  x={item.x}
                  y={item.y}
                  width={nodeW}
                  height={item.h}
                  rx={3}
                  fill={item.color}
                />
                <text
                  x={isLeft ? item.x + nodeW + 6 : item.x - 6}
                  y={item.y + item.h / 2 + 3.5}
                  textAnchor={isLeft ? 'start' : 'end'}
                  fontSize="10"
                  fontWeight="500"
                  fill="#1E293B"
                >
                  {item.node.code} {item.node.name.slice(0, 6)} ({tp})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
        <span>
          {hoveredEdge
            ? `流向详情：${nodePos.get(hoveredEdge.source)?.node.name} → ${
                nodePos.get(hoveredEdge.target)?.node.name
              } · 流量 ${(result.edgeFlows[hoveredEdge.id] || 0).toLocaleString()} ${unitName}（占总交付 ${
                result.totalDelivered > 0
                  ? (((result.edgeFlows[hoveredEdge.id] || 0) / result.totalDelivered) * 100).toFixed(1)
                  : '0'
              }%）`
            : '鼠标悬停任意流带可查看具体通道流量与全网占比'}
        </span>
        <span className="font-mono tabular-nums text-slate-400">
          全网有效流量总计 {result.totalDelivered.toLocaleString()} {unitName}
        </span>
      </div>
    </div>
  );
};

/**
 * 8. Cost vs. Lead-Time Pareto Frontier Scatter Plot
 */
export const ParetoFrontierChart: React.FC<{ points: ParetoPoint[] }> = ({ points }) => {
  const [hovered, setHovered] = useState<ParetoPoint | null>(null);
  if (points.length === 0) {
    return <div className="text-xs text-slate-400 py-8 text-center">暂无可行帕累托组合数据</div>;
  }

  const w = 520;
  const h = 215;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 34;

  const minX = Math.min(...points.map((p) => p.avgLeadTimeDays)) * 0.92;
  const maxX = Math.max(...points.map((p) => p.avgLeadTimeDays)) * 1.06;
  const minY = Math.min(...points.map((p) => p.totalCost)) * 0.95;
  const maxY = Math.max(...points.map((p) => p.totalCost)) * 1.05;

  const xPos = (x: number) => padL + ((x - minX) / Math.max(0.1, maxX - minX)) * (w - padL - padR);
  const yPos = (y: number) => h - padB - ((y - minY) / Math.max(1, maxY - minY)) * (h - padT - padB);

  const frontierPts = points
    .filter((p) => p.isParetoOptimal)
    .sort((a, b) => a.avgLeadTimeDays - b.avgLeadTimeDays);

  const frontierPath = frontierPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(p.avgLeadTimeDays).toFixed(1)} ${yPos(p.totalCost).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52">
        {[0, 0.5, 1].map((t) => {
          const val = minY + t * (maxY - minY);
          const y = yPos(val);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" />
              <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#94A3B8">
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {[0, 0.5, 1].map((t) => {
          const val = minX + t * (maxX - minX);
          const x = xPos(val);
          return (
            <text key={t} x={x} y={h - 14} textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#94A3B8">
              {val.toFixed(1)} 天
            </text>
          );
        })}

        <text x={14} y={(padT + h - padB) / 2} textAnchor="middle" fontSize="9" fill="#64748B" transform={`rotate(-90 14 ${(padT + h - padB) / 2})`}>
          总成本 (万元)
        </text>
        <text x={(padL + w - padR) / 2} y={h - 2} textAnchor="middle" fontSize="9" fill="#64748B">
          平均履约周期 (天)
        </text>

        {frontierPts.length > 1 && (
          <path d={frontierPath} fill="none" stroke="#0F766E" strokeWidth="2" strokeDasharray="4 3" />
        )}

        {points.map((pt) => {
          const cx = xPos(pt.avgLeadTimeDays);
          const cy = yPos(pt.totalCost);
          return (
            <g
              key={pt.id}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
            >
              {pt.isCurrent && (
                <circle cx={cx} cy={cy} r={8.5} fill="none" stroke="#0284C7" strokeWidth="1.8" />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={pt.isParetoOptimal ? 5 : 3.5}
                fill={pt.isCurrent ? '#0284C7' : pt.isParetoOptimal ? '#0F766E' : '#CBD5E1'}
                stroke="#FFFFFF"
                strokeWidth="1"
              />
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] inline-block" /> 帕累托最优前沿
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] inline-block" /> 当前方案
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1] inline-block" /> 被支配方案
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-700">
          {hovered
            ? `${hovered.label} (${hovered.facilityCount}仓) · 成本 ${hovered.totalCost.toFixed(1)}万 · ${hovered.avgLeadTimeDays}天`
            : `共识别 ${frontierPts.length} 个非支配前沿配置`}
        </span>
      </div>
    </div>
  );
};

/**
 * 9. OD Flow Heatmap & Multi-Modal Carbon Intensity Comparison
 */
export const OdHeatmapAndCarbonChart: React.FC<{
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  unitName: string;
}> = ({ nodes, edges, result, unitName }) => {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const customers = nodes.filter((n) => n.tier === 'customer' && !n.disrupted);

  // Find active hubs (RDC / Warehouse / Plant) directly feeding customers
  const servingEdges = edges.filter((e) => {
    const src = nodeMap.get(e.source);
    const tgt = nodeMap.get(e.target);
    return Boolean(src?.isOpen && !src?.disrupted && tgt?.tier === 'customer' && !e.disrupted);
  });

  const hubIds = Array.from(new Set(servingEdges.map((e) => e.source)));
  const hubs = hubIds.map((id) => nodeMap.get(id)).filter((n): n is NetworkNode => Boolean(n));

  const maxFlow = Math.max(
    1,
    ...servingEdges.map((e) => result.edgeFlows[e.id] || 0)
  );

  // Mode carbon & flow aggregation
  const modeStats: Record<TransportMode, { label: string; flow: number; co2Kg: number; color: string }> = {
    road: { label: '公路干线', flow: 0, co2Kg: 0, color: '#0F766E' },
    rail: { label: '铁路班列', flow: 0, co2Kg: 0, color: '#2563EB' },
    sea_air: { label: '海运/空运', flow: 0, co2Kg: 0, color: '#7C3AED' },
  };

  edges.forEach((e) => {
    const fl = result.edgeFlows[e.id] || 0;
    if (fl > 0) {
      modeStats[e.mode].flow += fl;
      modeStats[e.mode].co2Kg += fl * (e.distanceKm / 100) * e.co2PerUnitKm;
    }
  });

  const maxModeCo2 = Math.max(1, ...Object.values(modeStats).map((m) => m.co2Kg / 1000));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left 7 Cols: OD Flow Matrix Heatmap */}
      <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">OD 枢纽-客户流量分配热力矩阵</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              展示末端枢纽（Origin）向各终端市场（Destination）的实际分配流量强度
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono">单位: {unitName}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="text-left font-medium py-2 pr-3">供给枢纽 \ 终端群</th>
                {customers.map((c) => (
                  <th key={c.id} className="text-center font-medium px-2 py-2 whitespace-nowrap">
                    {c.code} {c.name.slice(0, 4)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hubs.map((hub) => (
                <tr key={hub.id}>
                  <td className="py-2 pr-3 font-medium text-slate-800 whitespace-nowrap">
                    <span className="font-mono text-slate-400 mr-1.5">{hub.code}</span>
                    {hub.name}
                  </td>
                  {customers.map((cust) => {
                    const edge = servingEdges.find(
                      (e) => e.source === hub.id && e.target === cust.id
                    );
                    const fl = edge ? result.edgeFlows[edge.id] || 0 : 0;
                    const intensity = edge ? fl / maxFlow : 0;
                    return (
                      <td key={cust.id} className="p-1 text-center">
                        {edge ? (
                          <div
                            className="py-1.5 px-2 rounded-md font-mono tabular-nums text-[11px] font-medium transition-colors"
                            style={{
                              backgroundColor:
                                fl > 0
                                  ? `rgba(15, 118, 110, ${0.12 + intensity * 0.72})`
                                  : '#F8FAFC',
                              color: intensity > 0.55 ? '#FFFFFF' : fl > 0 ? '#0F766E' : '#94A3B8',
                            }}
                            title={`${hub.name} → ${cust.name}: ${fl} ${unitName}`}
                          >
                            {fl}
                          </div>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right 5 Cols: Multi-Modal Carbon & Volume Breakdown */}
      <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">多式联运碳排强度与运量结构</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            不同运输方式的周转运量占比与温室气体排放对比
          </p>
        </div>

        <div className="space-y-4 pt-1">
          {(Object.keys(modeStats) as TransportMode[]).map((mKey) => {
            const m = modeStats[mKey];
            const tons = Number((m.co2Kg / 1000).toFixed(2));
            const pct = (tons / maxModeCo2) * 100;
            return (
              <div key={mKey} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{m.label}</span>
                  <div className="font-mono tabular-nums text-slate-600">
                    <span>运量 {m.flow.toLocaleString()}</span>
                    <span className="mx-2 text-slate-300">|</span>
                    <span className="font-semibold text-slate-900">{tons} 吨 CO₂</span>
                  </div>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(m.flow > 0 ? 4 : 0, pct)}%`, backgroundColor: m.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
          <span>全网综合碳排总量</span>
          <span className="font-mono tabular-nums font-semibold text-teal-700">
            {result.totalCo2Tons} 吨 CO₂
          </span>
        </div>
      </div>
    </div>
  );
};
