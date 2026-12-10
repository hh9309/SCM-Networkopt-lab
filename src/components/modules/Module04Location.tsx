import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  FacilityCurvePoint,
  GlobalSlicers,
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
  ParetoPoint,
} from '../../types/supplyChain';
import { FacilityTradeoffChart, ParetoFrontierChart } from '../Charts';
import { TIER_LABELS } from '../GlobalSlicerBar';
import { NetworkTopologyCanvas } from '../NetworkTopologyCanvas';

interface Module04Props {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  slicers: GlobalSlicers;
  curve: FacilityCurvePoint[];
  paretoPoints: ParetoPoint[];
  unitName: string;
  onToggleFacility: (nodeId: string) => void;
  onRunFacilityOptimization: () => void;
}

export const Module04Location: React.FC<Module04Props> = ({
  nodes,
  edges,
  result,
  slicers,
  curve,
  paretoPoints,
  unitName,
  onToggleFacility,
  onRunFacilityOptimization,
}) => {
  const candidates = nodes.filter((n) => n.isCandidate);
  const openRdcAndWhCount = nodes.filter(
    (n) => n.isCandidate && (n.tier === 'rdc' || n.tier === 'warehouse') && n.isOpen && !n.disrupted
  ).length;

  const bestCurvePoint =
    curve.length > 0
      ? curve.reduce((best, c) => (c.totalCost < best.totalCost ? c : best), curve[0])
      : null;

  return (
    <div className="space-y-6">
      {/* Header Action Banner */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400">04 · 设施选址与布局优化</div>
          <h2 className="text-lg font-semibold text-slate-900">
            区域配送中心 (RDC) 与多级仓储设施选址决策
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            动态权衡设施固定建设投资与长距离干线运输成本，支持单/多设施开关实验与全局 CFLP 最优选址求解
          </p>
        </div>

        <button
          type="button"
          onClick={onRunFacilityOptimization}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>一键求解最优设施组合</span>
        </button>
      </div>

      {/* Elbow Curve + Cost-LeadTime Pareto Frontier */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6 bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                设施数量与总成本权衡曲线 (Elbow Curve)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                随着开仓数量 p 增加，固定成本上升而运输成本下降
              </p>
            </div>
            {bestCurvePoint && (
              <span className="text-xs font-mono tabular-nums text-teal-700 font-medium">
                当前开仓 {openRdcAndWhCount} 个
              </span>
            )}
          </div>

          <FacilityTradeoffChart curve={curve} currentOpenCount={openRdcAndWhCount} />

          {bestCurvePoint && (
            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap justify-between gap-2">
              <span>推荐组合（p*={bestCurvePoint.facilityCount}）：{bestCurvePoint.openedNames.join('、')}</span>
              <span className="font-mono tabular-nums font-medium text-slate-800">
                满足率 {bestCurvePoint.fillRate}%
              </span>
            </div>
          )}
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                成本—时效帕累托最优前沿 (Pareto Frontier)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                对比所有可行选址组合的总成本与平均履约周期，标示当前配置与非支配最优边界
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              当前 {result.avgLeadTimeDays} 天
            </span>
          </div>

          <ParetoFrontierChart points={paretoPoints} />
        </div>
      </div>

      {/* Candidate Facility Matrix */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">候选设施选址矩阵与启停控制</h3>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            固定成本合计 {result.fixedFacilityCost.toFixed(1)} 万元
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-100">
                <th className="text-left font-medium px-4 py-2.5">设施名称</th>
                <th className="text-left font-medium px-3 py-2.5">层级/区</th>
                <th className="text-right font-medium px-3 py-2.5">固定成本</th>
                <th className="text-right font-medium px-3 py-2.5">吞吐/产能</th>
                <th className="text-right font-medium px-4 py-2.5">选址决策</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.map((node) => {
                const tp = result.nodeThroughputs[node.id] || 0;
                const util = Math.round((result.nodeUtilizations[node.id] || 0) * 100);
                return (
                  <tr key={node.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-800">{node.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">{node.code}</div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                      {TIER_LABELS[node.tier]} · {node.region}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {node.fixedCost} 万
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      <span className="text-slate-800">{tp}</span>
                      <span className="text-slate-400">/{node.capacity}</span>
                      <span className="ml-1.5 text-[11px] text-slate-500">({util}%)</span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleFacility(node.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          node.isOpen
                            ? 'bg-teal-700 text-white hover:bg-teal-800'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {node.isOpen ? '已选址启用' : '关闭候选'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Topology Reflection */}
      <NetworkTopologyCanvas
        nodes={nodes}
        edges={edges}
        result={result}
        slicers={slicers}
        selectedNodeId={null}
        selectedEdgeId={null}
        onSelectNode={() => {}}
        onSelectEdge={() => {}}
        unitName={unitName}
        heightClass="h-[400px]"
      />
    </div>
  );
};
