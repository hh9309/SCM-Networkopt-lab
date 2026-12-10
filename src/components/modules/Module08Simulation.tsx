import React, { useState } from 'react';
import { Camera, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  GlobalSlicers,
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
  ScenarioSnapshot,
  SimulationParams,
} from '../../types/supplyChain';
import { ScenarioComparisonChart } from '../Charts';
import { NetworkTopologyCanvas } from '../NetworkTopologyCanvas';

interface Module08Props {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  slicers: GlobalSlicers;
  params: SimulationParams;
  snapshots: ScenarioSnapshot[];
  unitName: string;
  onUpdateParams: (next: Partial<SimulationParams>) => void;
  onToggleNodeDisruption: (nodeId: string) => void;
  onToggleEdgeDisruption: (edgeId: string) => void;
  onSaveSnapshot: (name: string) => void;
  onResetDisruptions: () => void;
}

export const Module08Simulation: React.FC<Module08Props> = ({
  nodes,
  edges,
  result,
  slicers,
  params,
  snapshots,
  unitName,
  onUpdateParams,
  onToggleNodeDisruption,
  onToggleEdgeDisruption,
  onSaveSnapshot,
  onResetDisruptions,
}) => {
  const [snapName, setSnapName] = useState('');

  const criticalFacilities = nodes.filter((n) => n.tier !== 'customer');
  const nodeMap = new Map<string, NetworkNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const label = snapName.trim() || `推演情景 #${snapshots.length + 1}`;
    onSaveSnapshot(label);
    setSnapName('');
  };

  return (
    <div className="space-y-6">
      {/* Control Deck */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="text-xs text-slate-400">08 · 网络仿真与情景推演</div>
            <h2 className="text-lg font-semibold text-slate-900">
              需求波动、运价冲击与节点/干线中断压力测试
            </h2>
          </div>

          <button
            type="button"
            onClick={onResetDisruptions}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 恢复基准参数与故障节点
          </button>
        </div>

        {/* Sliders Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50/80 border border-slate-200/70 rounded-lg p-4">
            <div className="flex justify-between text-xs mb-2">
              <span className="font-medium text-slate-700">终端需求波动系数</span>
              <span className="font-mono tabular-nums font-semibold text-teal-700">
                {(params.demandMultiplier * 100).toFixed(0)}% ({result.totalDemand} {unitName})
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.6}
              step={0.05}
              value={params.demandMultiplier}
              onChange={(e) => onUpdateParams({ demandMultiplier: Number(e.target.value) })}
              className="w-full accent-teal-700 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
              <span>-40% 萎缩</span>
              <span>100% 基准</span>
              <span>+60% 激增</span>
            </div>
          </div>

          <div className="bg-slate-50/80 border border-slate-200/70 rounded-lg p-4">
            <div className="flex justify-between text-xs mb-2">
              <span className="font-medium text-slate-700">干线运价/燃油倍率</span>
              <span className="font-mono tabular-nums font-semibold text-amber-700">
                {(params.transportCostMultiplier * 100).toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.8}
              step={0.05}
              value={params.transportCostMultiplier}
              onChange={(e) => onUpdateParams({ transportCostMultiplier: Number(e.target.value) })}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
              <span>70% 低运价</span>
              <span>100% 基准</span>
              <span>180% 涨价</span>
            </div>
          </div>

          {/* Save Snapshot Form */}
          <form onSubmit={handleSave} className="bg-slate-50/80 border border-slate-200/70 rounded-lg p-4 flex flex-col justify-between">
            <div className="text-xs font-medium text-slate-700 mb-2">保存当前情景结果用于多方案对比</div>
            <div className="flex gap-2">
              <input
                type="text"
                value={snapName}
                onChange={(e) => setSnapName(e.target.value)}
                placeholder="情景命名（如：华东断供重路由）"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" /> 保存快照
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Disruption Simulation Matrix + Topology */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>突发中断故障注入控制</span>
            </div>
            <span className="text-xs text-slate-400">点击即可模拟断链</span>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">关键节点中断模拟</div>
            <div className="flex flex-wrap gap-1.5">
              {criticalFacilities.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onToggleNodeDisruption(n.id)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    n.disrupted
                      ? 'bg-red-50 border-red-300 text-red-700 font-medium'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {n.code} {n.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="text-xs font-medium text-slate-500 mb-2">主干线路中断模拟 (按高流量排序)</div>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {edges.slice(0, 12).map((e) => {
                const s = nodeMap.get(e.source);
                const t = nodeMap.get(e.target);
                return (
                  <div
                    key={e.id}
                    className="flex items-center justify-between text-xs py-1 px-2.5 rounded-lg bg-slate-50/70"
                  >
                    <span className="text-slate-700 truncate">
                      {s?.code} {s?.name} → {t?.code} {t?.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleEdgeDisruption(e.id)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        e.disrupted
                          ? 'bg-red-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {e.disrupted ? '已中断(点击恢复)' : '模拟中断'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="xl:col-span-7">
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
            heightClass="h-[385px]"
          />
        </div>
      </div>

      {/* Scenario Snapshot Comparison */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">多情景推演结果横向对比</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              对比不同需求压力、断供情景与重路由方案的总成本结构与满足率
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono">{snapshots.length} 个已存情景</span>
        </div>

        <ScenarioComparisonChart snapshots={snapshots} />
      </div>
    </div>
  );
};
