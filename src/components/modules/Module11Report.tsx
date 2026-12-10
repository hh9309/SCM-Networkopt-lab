import React, { useState } from 'react';
import { Database, Download, Eye, FileSpreadsheet, Printer } from 'lucide-react';
import { SUPPLY_CHAIN_CASES } from '../../data/cases';
import {
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
  SimulationParams,
  SupplyChainCase,
} from '../../types/supplyChain';
import { MODE_LABELS, TIER_LABELS } from '../GlobalSlicerBar';

interface Module11Props {
  activeCase: SupplyChainCase;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  params: SimulationParams;
}

export const Module11Report: React.FC<Module11Props> = ({
  activeCase,
  nodes,
  edges,
  result,
  params,
}) => {
  const [previewExpanded, setPreviewExpanded] = useState(true);
  const [activeSection, setActiveSection] = useState<string>('sec-1');

  const nodeMap = new Map<string, NetworkNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export current optimized solution CSV
  const exportCsv = () => {
    const header = [
      '通道ID',
      '起点节点',
      '终点节点',
      '运输方式',
      '距离(km)',
      '通道上限',
      '优化流量',
      '利用率(%)',
      '运输费用(万元)',
    ];
    const rows = edges.map((e) => {
      const s = nodeMap.get(e.source);
      const t = nodeMap.get(e.target);
      const fl = result.edgeFlows[e.id] || 0;
      const util = e.capacity > 0 ? ((fl / e.capacity) * 100).toFixed(1) : '0';
      const costWan = (
        (fl * e.distanceKm * e.unitCostPerKm * params.transportCostMultiplier) /
        10000
      ).toFixed(2);
      return [
        e.id,
        `${s?.code || ''} ${s?.name || ''}`,
        `${t?.code || ''} ${t?.name || ''}`,
        MODE_LABELS[e.mode],
        e.distanceKm,
        e.capacity,
        fl,
        util,
        costWan,
      ].join(',');
    });
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    triggerDownload(csv, `供应链优化运输明细_${activeCase.id}.csv`, 'text/csv;charset=utf-8');
  };

  // Export current optimized solution JSON
  const exportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      case: { id: activeCase.id, title: activeCase.title, industry: activeCase.industry },
      simulationParams: params,
      optimizationSummary: {
        totalCostWan: result.totalCost,
        procurementCostWan: result.procurementCost,
        productionCostWan: result.productionCost,
        fixedFacilityCostWan: result.fixedFacilityCost,
        transportCostWan: result.transportCost,
        inventoryCostWan: result.inventoryCost,
        fillRatePct: result.fillRate,
        avgLeadTimeDays: result.avgLeadTimeDays,
        totalCo2Tons: result.totalCo2Tons,
      },
      openedFacilities: nodes
        .filter((n) => n.isOpen && !n.disrupted && n.tier !== 'customer' && n.tier !== 'supplier')
        .map((n) => ({
          code: n.code,
          name: n.name,
          tier: n.tier,
          throughput: result.nodeThroughputs[n.id] || 0,
        })),
      edgeFlows: edges.map((e) => ({
        edgeId: e.id,
        from: nodeMap.get(e.source)?.name,
        to: nodeMap.get(e.target)?.name,
        flow: result.edgeFlows[e.id] || 0,
      })),
    };
    triggerDownload(
      JSON.stringify(payload, null, 2),
      `供应链网络优化方案_${activeCase.id}.json`,
      'application/json;charset=utf-8'
    );
  };

  // Download raw unmodified dataset for any of the 6 cases
  const downloadRawCaseJson = (c: SupplyChainCase) => {
    triggerDownload(
      JSON.stringify(c, null, 2),
      `原始案例数据_${c.industry}_${c.id}.json`,
      'application/json;charset=utf-8'
    );
  };

  const downloadRawCaseCsv = (c: SupplyChainCase) => {
    const rawMap = new Map(c.nodes.map((n) => [n.id, n]));
    const nodeHeader = [
      '数据类型',
      '编号',
      '名称',
      '层级',
      '区域',
      '容量/上限',
      '供应量',
      '需求量',
      '固定成本(万元)',
      '单位操作费(元)',
      '提前期(天)',
    ];
    const nodeRows = c.nodes.map((n) =>
      [
        '节点',
        n.code,
        n.name,
        TIER_LABELS[n.tier],
        n.region,
        n.capacity,
        n.supply,
        n.demand,
        n.fixedCost,
        n.unitProcCost,
        n.leadTimeDays,
      ].join(',')
    );
    const edgeHeader = [
      '数据类型',
      '弧段ID',
      '起点',
      '终点',
      '运输方式',
      '距离(km)',
      '单位费率(元/km)',
      '运力上限',
      '在途天数',
      '碳排因子',
      '',
    ];
    const edgeRows = c.edges.map((e) =>
      [
        '运输弧',
        e.id,
        `${rawMap.get(e.source)?.code || e.source} ${rawMap.get(e.source)?.name || ''}`,
        `${rawMap.get(e.target)?.code || e.target} ${rawMap.get(e.target)?.name || ''}`,
        MODE_LABELS[e.mode],
        e.distanceKm,
        e.unitCostPerKm,
        e.capacity,
        e.transitDays,
        e.co2PerUnitKm,
        '',
      ].join(',')
    );
    const csv =
      '\uFEFF' +
      [nodeHeader.join(','), ...nodeRows, '', edgeHeader.join(','), ...edgeRows].join('\n');
    triggerDownload(
      csv,
      `原始案例数据_${c.industry}_${c.id}.csv`,
      'text/csv;charset=utf-8'
    );
  };

  const openFacilities = nodes.filter(
    (n) => n.isOpen && !n.disrupted && n.tier !== 'customer' && n.tier !== 'supplier'
  );

  const costRows = [
    { label: '上游采购成本', val: result.procurementCost, color: 'bg-teal-700' },
    { label: '制造与仓储操作费', val: result.productionCost, color: 'bg-sky-600' },
    { label: '设施固定建设成本', val: result.fixedFacilityCost, color: 'bg-slate-600' },
    { label: '干线与末端运输费', val: result.transportCost, color: 'bg-amber-600' },
    { label: '多级安全与周转库存', val: result.inventoryCost, color: 'bg-violet-600' },
  ];

  const reportSections = [
    { id: 'sec-1', label: '一、方案绩效总览' },
    { id: 'sec-2', label: '二、五维成本核算' },
    { id: 'sec-3', label: '三、设施选址清单' },
    { id: 'sec-4', label: '四、物流路径分配' },
    { id: 'sec-5', label: '五、多级库存策略' },
    { id: 'sec-6', label: '六、瓶颈风险建议' },
  ];

  const jumpToSection = (id: string) => {
    setActiveSection(id);
    setPreviewExpanded(true);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      {/* Export Actions Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="text-xs text-slate-400">11 · 优化报告与方案导出</div>
          <h2 className="text-lg font-semibold text-slate-900">
            供应链网络规划决策报告、报告在线预览与原始案例数据下载
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> {previewExpanded ? '收起报告预览' : '展开报告预览'}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> 导出明细 CSV
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> 导出方案 JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> 打印 / 另存为 PDF
          </button>
        </div>
      </div>

      {/* Six Industry Cases Raw Data Download Matrix */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-teal-700 shrink-0" />
            <h3 className="text-sm font-semibold text-slate-900">六大实战案例原始数据下载</h3>
          </div>
          <span className="text-xs text-slate-400">
            提供各行业完整原始节点参数、运输距离、运价费率与供需基线（CSV / JSON）
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {SUPPLY_CHAIN_CASES.map((c) => (
            <div
              key={c.id}
              className="border border-slate-200/80 rounded-lg p-3.5 flex items-center justify-between gap-3 bg-slate-50/40 hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[11px] text-slate-400">
                  {c.industry} · {c.nodes.length} 节点 · {c.edges.length} 弧
                </div>
                <div className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                  {c.title}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => downloadRawCaseCsv(c)}
                  className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:border-teal-600 hover:text-teal-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => downloadRawCaseJson(c)}
                  className="px-2.5 py-1 text-[11px] font-medium text-white bg-slate-800 hover:bg-slate-900 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  JSON
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Report Preview with 6-Section Jump Navigation */}
      {previewExpanded && (
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          {/* Preview Toolbar & Section Anchors */}
          <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3 no-print">
            <span className="text-xs font-medium text-slate-700">报告在线预览（共 6 个核心章节）</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {reportSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpToSection(sec.id)}
                  className={`px-2.5 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeSection === sec.id
                      ? 'bg-teal-700 text-white font-medium'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          {/* Printable 6-Section Decision Report Document */}
          <div className="p-6 sm:p-8 space-y-8">
            <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400 mb-1">
                  供应链网络优化实验室 · 规划决策报告
                </div>
                <h1 className="text-2xl font-semibold text-slate-900">{activeCase.title}</h1>
                <div className="text-xs text-slate-500 mt-1.5">
                  行业场景：{activeCase.industry} · 求解模型：{result.solverStats.algorithm} · 需求倍率{' '}
                  {(params.demandMultiplier * 100).toFixed(0)}% · 服务水平{' '}
                  {(params.serviceLevel * 100).toFixed(1)}%
                </div>
              </div>
              <div className="text-right font-mono text-xs text-slate-400">
                生成日期：{new Date().toLocaleDateString('zh-CN')}
              </div>
            </div>

            {/* Section 1: Executive KPI Grid */}
            <section id="sec-1" className="scroll-mt-20">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                一、方案背景与核心绩效总览
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">{activeCase.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border border-slate-200 rounded-lg p-4 bg-slate-50/40">
                <div>
                  <div className="text-xs text-slate-500">供应链总成本</div>
                  <div className="text-lg font-semibold font-mono tabular-nums text-teal-700 mt-0.5">
                    {result.totalCost.toFixed(2)} 万元
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">客户需求满足率</div>
                  <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {result.fillRate}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">平均履约周期</div>
                  <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {result.avgLeadTimeDays} 天
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">碳排放估算总量</div>
                  <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {result.totalCo2Tons} 吨 CO₂
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Five-Dimension Cost Structure */}
            <section id="sec-2" className="scroll-mt-20">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                二、五维成本结构核算与构成拆解
              </h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="text-left font-medium px-3 py-2">成本科目</th>
                      <th className="text-right font-medium px-3 py-2">金额 (万元)</th>
                      <th className="text-right font-medium px-3 py-2">占比 (%)</th>
                      <th className="text-left font-medium px-3 py-2 w-40">结构比重</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {costRows.map((row) => {
                      const pct =
                        result.totalCost > 0 ? (row.val / result.totalCost) * 100 : 0;
                      return (
                        <tr key={row.label}>
                          <td className="px-3 py-2 font-medium text-slate-800">{row.label}</td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {row.val.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600">
                            {pct.toFixed(1)}%
                          </td>
                          <td className="px-3 py-2">
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${row.color}`}
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 3: Facility Location Decision Summary */}
            <section id="sec-3" className="scroll-mt-20">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                三、设施选址与网络节点启用清单（共 {openFacilities.length} 处）
              </h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="text-left font-medium px-3 py-2">编号</th>
                      <th className="text-left font-medium px-3 py-2">设施名称</th>
                      <th className="text-left font-medium px-3 py-2">层级 / 区域</th>
                      <th className="text-right font-medium px-3 py-2">固定建设费</th>
                      <th className="text-right font-medium px-3 py-2">实际吞吐量</th>
                      <th className="text-right font-medium px-3 py-2">负荷率</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {openFacilities.map((f) => {
                      const tp = result.nodeThroughputs[f.id] || 0;
                      const util = Math.round((result.nodeUtilizations[f.id] || 0) * 100);
                      return (
                        <tr key={f.id}>
                          <td className="px-3 py-2 font-mono text-slate-500">{f.code}</td>
                          <td className="px-3 py-2 font-medium text-slate-800">{f.name}</td>
                          <td className="px-3 py-2 text-slate-600">
                            {TIER_LABELS[f.tier]} · {f.region}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {f.fixedCost} 万元
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {tp} {activeCase.unitName}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">{util}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 4: Shortest Paths Summary */}
            <section id="sec-4" className="scroll-mt-20">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                四、主干运输流向与路径分配汇总
              </h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="text-left font-medium px-3 py-2">终端市场</th>
                      <th className="text-left font-medium px-3 py-2">最优溯源路径</th>
                      <th className="text-right font-medium px-3 py-2">总里程</th>
                      <th className="text-right font-medium px-3 py-2">单件成本</th>
                      <th className="text-right font-medium px-3 py-2">预计时效</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.shortestPaths.map((sp) => (
                      <tr key={sp.customerId}>
                        <td className="px-3 py-2 font-medium text-slate-800">{sp.customerName}</td>
                        <td className="px-3 py-2 text-slate-600">{sp.pathNames.join(' → ')}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {sp.totalDistKm} km
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {sp.totalUnitCost} 元
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {sp.leadTimeDays} 天
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 5: Multi-Echelon Inventory Strategy */}
            <section id="sec-5" className="scroll-mt-20">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                五、多级库存配置与安全库存策略
              </h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="text-left font-medium px-3 py-2">节点名称</th>
                      <th className="text-left font-medium px-3 py-2">层级</th>
                      <th className="text-right font-medium px-3 py-2">安全库存 SS</th>
                      <th className="text-right font-medium px-3 py-2">周转库存 CS</th>
                      <th className="text-right font-medium px-3 py-2">再订货点 ROP</th>
                      <th className="text-right font-medium px-3 py-2">持有成本</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.inventoryMetrics.slice(0, 8).map((inv) => (
                      <tr key={inv.nodeId}>
                        <td className="px-3 py-2 font-medium text-slate-800">
                          {inv.code} {inv.name}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{TIER_LABELS[inv.tier]}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-violet-700">
                          {inv.safetyStock}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {inv.cycleStock}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums font-medium">
                          {inv.reorderPoint}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {inv.holdingCost.toFixed(2)} 万元
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 6: Bottleneck Alerts & Recommendations */}
            <section id="sec-6" className="scroll-mt-20">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                六、网络瓶颈预警与风险应对建议
              </h3>
              {result.bottlenecks.length === 0 ? (
                <div className="text-xs text-emerald-700 bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5">
                  当前网络各节点与干线通道均处于健康负荷区间（&lt;88%），未发现明显拥堵或断供瓶颈，建议维持现有基准库存策略并定期复核区域需求波动。
                </div>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                  {result.bottlenecks.map((b) => (
                    <li key={b.id}>
                      <span className="font-semibold text-slate-900">{b.name}</span>：{b.reason}
                      {b.utilization > 0 && `（当前负荷 ${b.utilization}%）`}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
