import React from 'react';
import {
  GlobalSlicers,
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
} from '../../types/supplyChain';
import { CapacityUtilizationChart, CostDonutChart, SankeyFlowChart } from '../Charts';
import { MODE_LABELS, TIER_LABELS } from '../GlobalSlicerBar';

interface Module07Props {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  slicers: GlobalSlicers;
  unitName: string;
}

export const Module07CostAnalysis: React.FC<Module07Props> = ({
  nodes,
  edges,
  result,
  slicers,
  unitName,
}) => {
  const filteredNodes = nodes.filter((n) => {
    if (!slicers.tiers.includes(n.tier)) return false;
    if (!slicers.regions.includes(n.region)) return false;
    if (slicers.searchQuery.trim()) {
      const q = slicers.searchQuery.trim().toLowerCase();
      if (!n.name.toLowerCase().includes(q) && !n.code.toLowerCase().includes(q)) return false;
    }
    const util = result.nodeUtilizations[n.id] || 0;
    if (slicers.statusFilter === 'active' && (!n.isOpen || n.disrupted)) return false;
    if (slicers.statusFilter === 'bottleneck' && util < 0.88) return false;
    if (slicers.statusFilter === 'disrupted' && !n.disrupted) return false;
    return true;
  });

  const utilizationItems = filteredNodes
    .filter((n) => n.tier !== 'customer' && n.isOpen && !n.disrupted)
    .map((n) => ({
      code: n.code,
      name: n.name,
      utilization: result.nodeUtilizations[n.id] || 0,
      throughput: result.nodeThroughputs[n.id] || 0,
      capacity: n.tier === 'supplier' ? n.supply || n.capacity : n.capacity,
    }))
    .sort((a, b) => b.utilization - a.utilization);

  const unitTotalCost =
    result.totalDelivered > 0 ? (result.totalCost * 10000) / result.totalDelivered : 0;

  const nodeMap = new Map<string, NetworkNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const filteredEdges = edges.filter((e) => slicers.modes.includes(e.mode));

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-xl p-4">
          <div className="text-xs text-slate-500">供应链总成本</div>
          <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {result.totalCost.toFixed(1)} <span className="text-xs font-normal text-slate-400">万元</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
            单件落地 {Math.round(unitTotalCost)} 元/{unitName}
          </div>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-xl p-4">
          <div className="text-xs text-slate-500">订单满足率</div>
          <div
            className={`text-xl font-semibold font-mono tabular-nums mt-1 ${
              result.feasible ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {result.fillRate}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
            实达 {result.totalDelivered} / {result.totalDemand} {unitName}
          </div>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-xl p-4">
          <div className="text-xs text-slate-500">平均履约周期</div>
          <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {result.avgLeadTimeDays} <span className="text-xs font-normal text-slate-400">天</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">端到端加权最短路径</div>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-xl p-4">
          <div className="text-xs text-slate-500">干线运输占比</div>
          <div className="text-xl font-semibold font-mono tabular-nums text-amber-700 mt-1">
            {result.totalCost > 0 ? ((result.transportCost / result.totalCost) * 100).toFixed(1) : '0.0'}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
            {result.transportCost.toFixed(2)} 万元
          </div>
        </div>
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500">物流碳排放估算</div>
          <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {result.totalCo2Tons} <span className="text-xs font-normal text-slate-400">吨 CO₂</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">按公铁海空运距核算</div>
        </div>
      </div>

      {/* Cost Donut + Node Capacity Utilization */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">五维成本结构分解</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              采购、制造、固定建设、运输与库存持有成本占比
            </p>
          </div>
          <CostDonutChart result={result} />
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">设施产能与吞吐负荷率排行</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                垂直参考线标注 88% 高负荷警戒线，受切片器筛选控制
              </p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              显示 {utilizationItems.length} 个设施
            </span>
          </div>
          {utilizationItems.length > 0 ? (
            <CapacityUtilizationChart items={utilizationItems} />
          ) : (
            <div className="text-xs text-slate-400 py-8 text-center">当前切片条件下无匹配设施</div>
          )}
        </div>
      </div>

      {/* Five-Tier Supply Chain Sankey Flow Visualization */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              五级供应链全链路桑基流向图 (Sankey Flow)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              直观追踪“供应商 → 工厂 → 区域中心 → 仓储 → 终端客户”全网物流守恒分配与核心枢纽分流比例
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            有效通道 {filteredEdges.filter((e) => (result.edgeFlows[e.id] || 0) > 0).length} 条
          </span>
        </div>
        <SankeyFlowChart
          nodes={nodes}
          edges={filteredEdges}
          result={result}
          unitName={unitName}
        />
      </div>

      {/* Active Lanes Cost & Efficiency Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">运输弧段流量与经济效率明细</h3>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            共 {filteredEdges.length} 条运输弧
          </span>
        </div>
        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="text-left font-medium px-4 py-2.5">运输通道</th>
                <th className="text-left font-medium px-3 py-2.5">方式</th>
                <th className="text-right font-medium px-3 py-2.5">距离</th>
                <th className="text-right font-medium px-3 py-2.5">流量 / 上限</th>
                <th className="text-right font-medium px-3 py-2.5">利用率</th>
                <th className="text-right font-medium px-4 py-2.5">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEdges.map((edge) => {
                const fl = result.edgeFlows[edge.id] || 0;
                const util = edge.capacity > 0 ? Math.round((fl / edge.capacity) * 100) : 0;
                const src = nodeMap.get(edge.source);
                const tgt = nodeMap.get(edge.target);
                return (
                  <tr key={edge.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-medium text-slate-800">
                      {src?.code} {src?.name} → {tgt?.code} {tgt?.name}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {MODE_LABELS[edge.mode]}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600">
                      {edge.distanceKm} km
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      <span className="text-slate-900 font-medium">{fl}</span>
                      <span className="text-slate-400"> / {edge.capacity}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {util}%
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium">
                      {edge.disrupted ? (
                        <span className="text-red-600">中断</span>
                      ) : util >= 88 ? (
                        <span className="text-amber-600">高负荷</span>
                      ) : fl > 0 ? (
                        <span className="text-emerald-700">正常通行</span>
                      ) : (
                        <span className="text-slate-400">备用闲置</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filtered Nodes Summary */}
      <div className="text-xs text-slate-400 flex flex-wrap gap-3">
        <span>当前切片节点分布:</span>
        {(['supplier', 'plant', 'rdc', 'warehouse', 'customer'] as const).map((t) => (
          <span key={t}>
            {TIER_LABELS[t]} {filteredNodes.filter((n) => n.tier === t).length}
          </span>
        ))}
      </div>
    </div>
  );
};
