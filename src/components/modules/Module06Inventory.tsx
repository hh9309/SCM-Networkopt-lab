import React from 'react';
import { OptimizationResult, SimulationParams } from '../../types/supplyChain';
import { ServiceLevelCurveChart } from '../Charts';
import { TIER_LABELS } from '../GlobalSlicerBar';

interface Module06Props {
  result: OptimizationResult;
  params: SimulationParams;
  unitName: string;
  onUpdateParams: (next: Partial<SimulationParams>) => void;
}

export const Module06Inventory: React.FC<Module06Props> = ({
  result,
  params,
  unitName,
  onUpdateParams,
}) => {
  const totalSS = result.inventoryMetrics.reduce((s, m) => s + m.safetyStock, 0);
  const totalCS = result.inventoryMetrics.reduce((s, m) => s + m.cycleStock, 0);
  const avgPooling =
    result.inventoryMetrics.filter((m) => m.poolingSavingPct > 0).length > 0
      ? Math.round(
          result.inventoryMetrics
            .filter((m) => m.poolingSavingPct > 0)
            .reduce((s, m) => s + m.poolingSavingPct, 0) /
            result.inventoryMetrics.filter((m) => m.poolingSavingPct > 0).length
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400">06 · 多级库存与节点协同</div>
          <h2 className="text-lg font-semibold text-slate-900">
            多级安全库存 (METRIC)、再订货点与风险池化协同
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            动态调节目标订单服务水平 (CSL)，观察各层级中心仓与前置仓的安全库存及持有成本非线性响应
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-2.5 shrink-0">
          <div className="flex items-center justify-between gap-6 text-xs mb-1">
            <span className="text-slate-600">目标服务水平 (Service Level)</span>
            <span className="font-mono tabular-nums font-semibold text-violet-700">
              {(params.serviceLevel * 100).toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min={0.90}
            max={0.995}
            step={0.005}
            value={params.serviceLevel}
            onChange={(e) => onUpdateParams({ serviceLevel: Number(e.target.value) })}
            className="w-56 accent-violet-700 cursor-pointer"
          />
        </div>
      </div>

      {/* KPI & Curve Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500">全网安全库存总量 (SS)</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {totalSS.toLocaleString()} <span className="text-xs font-normal text-slate-400">{unitName}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">周期周转库存 (CS)</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {totalCS.toLocaleString()} <span className="text-xs font-normal text-slate-400">{unitName}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">期间库存持有成本</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-violet-700 mt-1">
                {result.inventoryCost.toFixed(2)} <span className="text-xs font-normal text-slate-400">万元</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">RDC 风险池化节余</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-emerald-700 mt-1">
                -{avgPooling}% <span className="text-xs font-normal text-slate-400">安全库存</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">平方根风险池化定律：</strong>
            当区域配送中心 (RDC) 聚合 n 个独立市场需求波动时，所需安全库存按 1/√n 比例收敛。通过提高服务水平至 99% 以上时，边际库存成本呈指数级陡升（见右侧曲线）。
          </div>
        </div>

        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              服务水平与全网库存持有成本敏感性曲线
            </h3>
            <span className="text-xs text-slate-400 font-mono">SS = z(α) · σ · √L</span>
          </div>
          <ServiceLevelCurveChart
            currentSl={params.serviceLevel}
            baseInventoryCost={result.inventoryCost}
          />
        </div>
      </div>

      {/* Multi-echelon Inventory Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">各节点库存策略与补货参数台账</h3>
          <span className="text-xs text-slate-400">单位: {unitName} / 万元</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-100">
                <th className="text-left font-medium px-4 py-2.5">节点名称</th>
                <th className="text-left font-medium px-3 py-2.5">层级/区</th>
                <th className="text-right font-medium px-3 py-2.5">周期流量</th>
                <th className="text-right font-medium px-3 py-2.5">提前期</th>
                <th className="text-right font-medium px-3 py-2.5">安全库存 SS</th>
                <th className="text-right font-medium px-3 py-2.5">周转库存 CS</th>
                <th className="text-right font-medium px-3 py-2.5">再订货点 ROP</th>
                <th className="text-right font-medium px-4 py-2.5">持有成本</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.inventoryMetrics.map((m) => (
                <tr key={m.nodeId} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-slate-400 mr-2">{m.code}</span>
                    <span className="font-medium text-slate-800">{m.name}</span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {TIER_LABELS[m.tier]} · {m.region}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-800">
                    {m.throughput}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-500">
                    {m.leadTimeDays} 天
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-violet-700 font-medium">
                    {m.safetyStock}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600">
                    {m.cycleStock}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-900 font-medium">
                    {m.reorderPoint}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-800">
                    {m.holdingCost.toFixed(2)} 万
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
