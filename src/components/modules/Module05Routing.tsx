import React, { useState } from 'react';
import { Route, Truck } from 'lucide-react';
import {
  GlobalSlicers,
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
  SimulationParams,
} from '../../types/supplyChain';
import { OdHeatmapAndCarbonChart } from '../Charts';
import { NetworkTopologyCanvas } from '../NetworkTopologyCanvas';

interface Module05Props {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  slicers: GlobalSlicers;
  params: SimulationParams;
  unitName: string;
  onUpdateParams: (next: Partial<SimulationParams>) => void;
}

export const Module05Routing: React.FC<Module05Props> = ({
  nodes,
  edges,
  result,
  slicers,
  params,
  unitName,
  onUpdateParams,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    result.shortestPaths[0]?.customerId || null
  );

  const activePath =
    result.shortestPaths.find((p) => p.customerId === selectedCustomerId) ||
    result.shortestPaths[0];

  return (
    <div className="space-y-6">
      {/* Header + Vehicle Capacity Slider */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400">05 · 物流路径与运输优化</div>
          <h2 className="text-lg font-semibold text-slate-900">
            Dijkstra 最短经济路径追踪与末端车辆调度 (VRP)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            点击下方客户交付路径行，即可在拓扑图上高亮端到端多式联运走廊
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-2.5 shrink-0">
          <Truck className="w-4 h-4 text-teal-700 shrink-0" />
          <div className="text-xs">
            <div className="flex items-center justify-between gap-4 mb-1">
              <span className="text-slate-600">单车核载容量</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {params.vehicleCapacity} {unitName}/车
              </span>
            </div>
            <input
              type="range"
              min={300}
              max={1500}
              step={100}
              value={params.vehicleCapacity}
              onChange={(e) => onUpdateParams({ vehicleCapacity: Number(e.target.value) })}
              className="w-44 accent-teal-700 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Interactive Path Highlight Topology */}
      <NetworkTopologyCanvas
        nodes={nodes}
        edges={edges}
        result={result}
        slicers={slicers}
        selectedNodeId={selectedCustomerId}
        selectedEdgeId={null}
        highlightPathEdgeIds={activePath?.pathEdgeIds || []}
        highlightPathNodeIds={activePath?.pathNodeIds || []}
        onSelectNode={(id) => {
          const sp = result.shortestPaths.find((p) => p.customerId === id);
          if (sp) setSelectedCustomerId(id);
        }}
        onSelectEdge={() => {}}
        unitName={unitName}
        heightClass="h-[380px]"
      />

      {/* Two Tables: Shortest Paths & VRP Dispatch */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Route className="w-4 h-4 text-teal-700" />
              <span>端到端最低成本路径 (Dijkstra)</span>
            </div>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              平均时效 {result.avgLeadTimeDays} 天
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {result.shortestPaths.map((sp) => {
              const selected = sp.customerId === selectedCustomerId;
              return (
                <button
                  key={sp.customerId}
                  type="button"
                  onClick={() => setSelectedCustomerId(selected ? null : sp.customerId)}
                  className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                    selected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-900">{sp.customerName}</span>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="text-slate-500">{sp.totalDistKm} km</span>
                      <span className="text-teal-700 font-semibold">{sp.totalUnitCost} 元/件</span>
                      <span className="text-slate-600">{sp.leadTimeDays} 天</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {sp.pathNames.join(' → ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* VRP Dispatch Table */}
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Truck className="w-4 h-4 text-teal-700" />
              <span>末端车队调度与配送排班</span>
            </div>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              共 {result.vrpRoutes.length} 班次
            </span>
          </div>

          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="text-left font-medium px-4 py-2.5">车次</th>
                  <th className="text-left font-medium px-3 py-2.5">发运节点 → 客户</th>
                  <th className="text-right font-medium px-3 py-2.5">装载率</th>
                  <th className="text-right font-medium px-3 py-2.5">往返里程</th>
                  <th className="text-right font-medium px-4 py-2.5">运费</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.vrpRoutes.map((route) => {
                  const loadPct = Math.round((route.loadUnits / route.capacityUnits) * 100);
                  return (
                    <tr key={route.vehicleId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2 font-mono font-semibold text-slate-700">
                        {route.vehicleId}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        <span className="text-slate-800 font-medium">{route.hubName}</span>
                        <span className="mx-1 text-slate-400">→</span>
                        <span>{route.stopNames.join('、')}</span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        <span className={loadPct >= 85 ? 'text-emerald-700 font-medium' : 'text-amber-700'}>
                          {loadPct}%
                        </span>
                        <span className="text-slate-400 ml-1">({route.loadUnits})</span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600">
                        {route.totalDistanceKm} km
                      </td>
                      <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-800">
                        {route.estimatedCost.toFixed(2)} 万
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* OD Flow Matrix Heatmap & Multi-Modal Carbon Comparison */}
      <OdHeatmapAndCarbonChart
        nodes={nodes}
        edges={edges}
        result={result}
        unitName={unitName}
      />
    </div>
  );
};
