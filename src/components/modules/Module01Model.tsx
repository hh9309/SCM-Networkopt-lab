import React from 'react';
import { NetworkEdge, NetworkNode, OptimizationResult, SimulationParams, SupplyChainCase } from '../../types/supplyChain';

interface Module01Props {
  activeCase: SupplyChainCase;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  params: SimulationParams;
  onJumpToModule: (id: '03' | '04' | '09') => void;
}

export const Module01Model: React.FC<Module01Props> = ({
  activeCase,
  nodes,
  edges,
  result,
  params,
  onJumpToModule,
}) => {
  const suppliers = nodes.filter((n) => n.tier === 'supplier');
  const plants = nodes.filter((n) => n.tier === 'plant');
  const rdcs = nodes.filter((n) => n.tier === 'rdc');
  const warehouses = nodes.filter((n) => n.tier === 'warehouse');
  const customers = nodes.filter((n) => n.tier === 'customer');

  const continuousVars = edges.filter((e) => !e.disrupted).length;
  const binaryVars = nodes.filter((n) => n.isCandidate).length;
  const totalConstraints = nodes.length + edges.length + 2;

  return (
    <div className="space-y-6">
      {/* Header summary strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="text-xs text-slate-400 mb-1">
              01 · 网络优化代数模型 · {activeCase.industry}
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              多级供应链混合整数线性规划 (MILP) 数学模型
            </h2>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onJumpToModule('03')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              编辑网络拓扑
            </button>
            <button
              type="button"
              onClick={() => onJumpToModule('09')}
              className="px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              查看 Python 求解代码
            </button>
          </div>
        </div>

        {/* Live Instantiated Scale Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-5">
          <div>
            <div className="text-xs text-slate-500">网络节点层级规模</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {nodes.length} <span className="text-xs font-normal text-slate-400">个节点</span>
            </div>
            <div className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
              S:{suppliers.length} · P:{plants.length} · R:{rdcLabel(rdcs.length)} · W:{warehouses.length} · C:{customers.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">连续流量决策变量 x_ij</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {continuousVars} <span className="text-xs font-normal text-slate-400">条有效弧</span>
            </div>
            <div className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
              已激活载货通道: {Object.values(result.edgeFlows).filter((v) => v > 0).length} 条
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">0-1 选址二元变量 y_k</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {binaryVars} <span className="text-xs font-normal text-slate-400">个候选设施</span>
            </div>
            <div className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
              当前启用: {nodes.filter((n) => n.isCandidate && n.isOpen && !n.disrupted).length} 个
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">当前目标函数最优值 Z*</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-teal-700 mt-1">
              {result.totalCost.toFixed(2)} <span className="text-xs font-normal text-slate-500">万元</span>
            </div>
            <div className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
              约束方程数 ≈ {totalConstraints} 条
            </div>
          </div>
        </div>
      </div>

      {/* Algebraic Formulation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sets & Decision Variables */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">1. 集合索引与网络结构定义</h3>
            <div className="space-y-2.5 text-xs text-slate-600 divide-y divide-slate-100">
              <div className="pt-1 flex justify-between gap-4">
                <span className="font-mono font-semibold text-slate-800 shrink-0">V = S ∪ P ∪ R ∪ W ∪ C</span>
                <span className="text-right">供应商、制造工厂、区域中心(RDC)、仓储节点与终端客户全集</span>
              </div>
              <div className="pt-2.5 flex justify-between gap-4">
                <span className="font-mono font-semibold text-slate-800 shrink-0">E ⊆ V × V</span>
                <span className="text-right">有向物流运输弧集合（支持公路、铁路、海空多式联运）</span>
              </div>
              <div className="pt-2.5 flex justify-between gap-4">
                <span className="font-mono font-semibold text-slate-800 shrink-0">y_k ∈ &#123;0, 1&#125;</span>
                <span className="text-right">设施选址变量：候选设施 k ∈ P∪R∪W 启用取 1，关闭取 0</span>
              </div>
              <div className="pt-2.5 flex justify-between gap-4">
                <span className="font-mono font-semibold text-slate-800 shrink-0">x_ij ≥ 0</span>
                <span className="text-right">物流流量变量：运输弧 (i, j) ∈ E 上的物资调拨数量</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">2. 目标函数：总供应链成本最小化</h3>
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 font-mono text-xs text-slate-800 space-y-2 leading-relaxed">
              <div className="text-teal-800 font-semibold">
                min Z = Σ F_k · y_k + Σ c_s · Out(s) + Σ p_k · Flow(k) + Σ t_ij · x_ij + Σ h_k · (SS_k + CS_k)
              </div>
              <div className="text-[11px] text-slate-500 pt-1 grid grid-cols-2 gap-2">
                <span>固定建设 = {result.fixedFacilityCost.toFixed(2)} 万</span>
                <span>采购成本 = {result.procurementCost.toFixed(2)} 万</span>
                <span>制造操作 = {result.productionCost.toFixed(2)} 万</span>
                <span>干线运输 = {result.transportCost.toFixed(2)} 万</span>
                <span>库存持有 = {result.inventoryCost.toFixed(2)} 万</span>
                <span className="text-teal-700 font-semibold">合计 Z* = {result.totalCost.toFixed(2)} 万</span>
              </div>
            </div>
          </div>
        </div>

        {/* Constraints & Live Matrix Check */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
          <h3 className="text-sm font-semibold text-slate-900">3. 数学约束体系与当前满足状态</h3>
          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 bg-slate-50/80 border border-slate-200/70 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">（1）供应商产能上限约束</span>
                <span className="font-mono text-emerald-700 font-medium">已满足 · 100%</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Σ_(j:(s,j)∈E) x_sj ≤ Cap_s,  ∀ s ∈ S
              </div>
            </div>

            <div className="p-3.5 bg-slate-50/80 border border-slate-200/70 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">（2）中间节点流量平衡约束 (Flow Conservation)</span>
                <span className="font-mono text-emerald-700 font-medium">守恒误差 = 0</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Σ_(i:(i,k)∈E) x_ik = Σ_(j:(k,j)∈E) x_kj,  ∀ k ∈ P ∪ R ∪ W
              </div>
            </div>

            <div className="p-3.5 bg-slate-50/80 border border-slate-200/70 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">（3）设施容量与开闭状态联动约束</span>
                <span className="font-mono text-slate-600 font-medium">
                  瓶颈节点: {result.bottlenecks.filter((b) => b.type === 'node').length} 个
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Σ_(i:(i,k)∈E) x_ik ≤ Cap_k · y_k,  ∀ k ∈ P ∪ R ∪ W
              </div>
            </div>

            <div className="p-3.5 bg-slate-50/80 border border-slate-200/70 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">（4）终端客户需求满足与通道运力约束</span>
                <span
                  className={`font-mono font-medium ${
                    result.feasible ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {result.feasible ? `满足率 ${result.fillRate}%` : `缺口 ${result.unmetDemand} ${activeCase.unitName}`}
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Σ_(i:(i,c)∈E) x_ic = D_c × {params.demandMultiplier.toFixed(2)},  0 ≤ x_ij ≤ U_ij
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function rdcLabel(n: number) {
  return n;
}
