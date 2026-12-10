import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Loader2, Play, RotateCcw, Terminal } from 'lucide-react';
import { generatePythonSolverCode } from '../../engine/pythonGenerator';
import {
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
  SimulationParams,
  SupplyChainCase,
} from '../../types/supplyChain';

interface Module09Props {
  activeCase: SupplyChainCase;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  params: SimulationParams;
  onUpdateParams: (next: Partial<SimulationParams>) => void;
  onExecuteSolver: () => NetworkNode[];
}

interface PythonRunOutput {
  stdout: string;
  elapsedMs: number;
  iterations: number;
  activeLanes: { label: string; flow: number; capacity: number; mode: string }[];
  ranAt: string;
}

export const Module09PythonSolver: React.FC<Module09Props> = ({
  activeCase,
  nodes,
  edges,
  result,
  params,
  onUpdateParams,
  onExecuteSolver,
}) => {
  const [copied, setCopied] = useState(false);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [outputView, setOutputView] = useState<'all' | 'console' | 'charts'>('all');
  const [pyOutput, setPyOutput] = useState<PythonRunOutput | null>(null);

  const generatedCode = useMemo(
    () => generatePythonSolverCode(activeCase, nodes, edges, params),
    [activeCase, nodes, edges, params]
  );

  const [editableCode, setEditableCode] = useState<string>(generatedCode);
  const [isCustomCode, setIsCustomCode] = useState(false);

  // Sync generated code when network/case/params change unless user manually edited
  useEffect(() => {
    if (!isCustomCode) {
      setEditableCode(generatedCode);
    }
  }, [generatedCode, isCustomCode]);

  const buildLocalStdout = (targetNodes: NetworkNode[]): PythonRunOutput => {
    const map = new Map(targetNodes.map((n) => [n.id, n]));
    const openedCodes = targetNodes
      .filter(
        (n) =>
          n.isOpen &&
          !n.disrupted &&
          (n.tier === 'plant' || n.tier === 'rdc' || n.tier === 'warehouse')
      )
      .map((n) => n.code);
    const activeLanes = edges
      .filter((e) => !e.disrupted && (result.edgeFlows[e.id] || 0) > 0)
      .map((e) => ({
        label: `${map.get(e.source)?.code || e.source}->${map.get(e.target)?.code || e.target}`,
        flow: result.edgeFlows[e.id] || 0,
        capacity: e.capacity,
        mode: e.mode,
      }));

    const lines = [
      `Browser Solver Kernel (Static Mode) | Engine: ${params.solverMethod.toUpperCase()}`,
      `Solver Status: ${result.feasible ? 'Optimal' : 'Partial Feasible'} | Iterations: ${result.solverStats.iterations} | Elapsed: ${result.solverStats.solveTimeMs} ms`,
      `Opened Facilities (${openedCodes.length}): ${openedCodes.join(', ')}`,
      `Demand Fulfilled: ${result.totalDelivered} / ${result.totalDemand} (${result.fillRate}%)`,
      `Cost Breakdown (10k CNY): Fixed=${result.fixedFacilityCost.toFixed(2)}, Procurement=${result.procurementCost.toFixed(2)}, Ops=${result.productionCost.toFixed(2)}, Transport=${result.transportCost.toFixed(2)}`,
      '-'.repeat(68),
      ...activeLanes.slice(0, 12).map((ln) => {
        const util = ((ln.flow / Math.max(1, ln.capacity)) * 100).toFixed(1);
        return `Lane ${ln.label.padEnd(12)} | Flow: ${String(ln.flow).padStart(6)} / Cap: ${String(ln.capacity).padStart(5)} (${util.padStart(5)}%) | Mode: ${ln.mode}`;
      }),
    ];

    return {
      stdout: lines.join('\n'),
      elapsedMs: result.solverStats.solveTimeMs,
      iterations: result.solverStats.iterations,
      activeLanes,
      ranAt: new Date().toLocaleTimeString('zh-CN'),
    };
  };

  const executePythonInProject = async (targetNodes: NetworkNode[]) => {
    setRunning(true);
    setRunError(null);
    try {
      const resp = await fetch('/api/python/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodes: targetNodes,
          edges,
          params,
        }),
      });
      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok || !contentType.includes('application/json')) {
        // Static deployment (e.g. GitHub Pages) fallback
        setPyOutput(buildLocalStdout(targetNodes));
        return;
      }
      const data = await resp.json();
      setPyOutput({
        stdout: data.stdout || '',
        elapsedMs: data.elapsedMs ?? result.solverStats.solveTimeMs,
        iterations: data.iterations ?? result.solverStats.iterations,
        activeLanes: data.activeLanes || [],
        ranAt: new Date().toLocaleTimeString('zh-CN'),
      });
    } catch {
      // Static deployment or offline fallback
      setPyOutput(buildLocalStdout(targetNodes));
    } finally {
      setRunning(false);
    }
  };

  // Run automatically on mount and whenever case/method switches
  useEffect(() => {
    executePythonInProject(nodes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCase.id, params.solverMethod]);

  const handleRunCodeClick = () => {
    const nextNodes = onExecuteSolver();
    executePythonInProject(nextNodes);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editableCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = editableCode;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadPy = () => {
    const blob = new Blob([editableCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `supply_chain_${activeCase.id}_${params.solverMethod}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const activeLanesForChart = useMemo(() => {
    if (pyOutput && pyOutput.activeLanes.length > 0) {
      return pyOutput.activeLanes.slice(0, 8);
    }
    return edges
      .filter((e) => (result.edgeFlows[e.id] || 0) > 0 && !e.disrupted)
      .slice(0, 8)
      .map((e) => ({
        label: `${nodeMap.get(e.source)?.code || e.source}->${nodeMap.get(e.target)?.code || e.target}`,
        flow: result.edgeFlows[e.id] || 0,
        capacity: e.capacity,
        mode: e.mode,
      }));
  }, [pyOutput, edges, result.edgeFlows, nodeMap]);

  return (
    <div className="space-y-6">
      {/* Solver Control Header */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">09 · Python网络求解引擎</div>
            <h2 className="text-lg font-semibold text-slate-900">
              运筹学求解器配置、收敛过程与 PuLP/NetworkX 脚本生成
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制代码' : '复制代码'}</span>
            </button>

            <button
              type="button"
              disabled={running}
              onClick={handleRunCodeClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>运行代码</span>
            </button>
          </div>
        </div>

        {/* Algorithm Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['min_cost_flow', '最小费用流 (SSP-LP)'],
                ['cflp_exact', '设施选址 (CFLP-MILP)'],
                ['p_median', 'P-中位选址 (P-Median)'],
                ['heuristic_sa', '模拟退火启发式 (SA)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onUpdateParams({ solverMethod: key })}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  params.solverMethod === key
                    ? 'bg-white text-slate-900 font-medium shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {params.solverMethod === 'p_median' && (
            <div className="flex items-center gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
              <span className="text-slate-600">最大开启仓库数 P:</span>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={params.maxOpenFacilities}
                onChange={(e) => onUpdateParams({ maxOpenFacilities: Number(e.target.value) })}
                className="w-28 accent-teal-700 cursor-pointer"
              />
              <span className="font-mono font-semibold text-teal-700">{params.maxOpenFacilities}</span>
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Python Script Editor */}
      <div className="bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800">
        <div className="px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs font-mono text-slate-300">
            <span>supply_chain_{activeCase.id}_{params.solverMethod}.py</span>
            <span className="text-slate-500 hidden sm:inline">
              · 外部运行需安装: pip install pulp networkx matplotlib
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isCustomCode && (
              <button
                type="button"
                onClick={() => {
                  setIsCustomCode(false);
                  setEditableCode(generatedCode);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> 还原同步脚本
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制代码' : '复制代码'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-600 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> 下载 .py
            </button>
          </div>
        </div>
        <textarea
          value={editableCode}
          onChange={(e) => {
            setIsCustomCode(true);
            setEditableCode(e.target.value);
          }}
          spellCheck={false}
          aria-label="Python 求解脚本代码编辑器"
          className="w-full h-80 p-5 bg-slate-900 text-slate-200 text-xs font-mono leading-relaxed focus:outline-none resize-y"
        />
      </div>

      {/* Output Window (输出窗口：运行结果日志 + 英文标注输出图表) */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-teal-700 shrink-0" />
            <h3 className="text-sm font-semibold text-slate-900">输出窗口 · 求解结果与可视化图表</h3>
            {pyOutput && (
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                运行时间 {pyOutput.ranAt} · 耗时 {pyOutput.elapsedMs} ms
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-xs">
            {(
              [
                ['all', '全部输出'],
                ['console', '运行控制台'],
                ['charts', '输出图表'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setOutputView(k)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  outputView === k
                    ? 'bg-white text-slate-900 font-medium shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 space-y-6">
          {runError && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              运行出错：{runError}
            </div>
          )}

          {/* Console Output */}
          {(outputView === 'all' || outputView === 'console') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">标准输出日志 (Python Stdout)</span>
                <span className="font-mono text-emerald-700 font-medium">
                  {result.feasible ? 'Status: Optimal' : 'Status: Partial Feasible'} · Z* = {result.totalCost.toFixed(2)} (10k CNY)
                </span>
              </div>
              <pre className="bg-slate-950 text-emerald-300/95 rounded-lg p-4 text-xs font-mono leading-relaxed overflow-x-auto max-h-60">
                {running
                  ? 'Executing Python 3.11 network optimization kernel...'
                  : pyOutput?.stdout || '点击右上角「运行代码」即可在此查看 Python 求解控制台输出。'}
              </pre>
            </div>
          )}

          {/* English-Labeled Output Charts matching the Python Matplotlib Plots */}
          {(outputView === 'all' || outputView === 'charts') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">
                  可视化输出图表（英文标题、图例与坐标轴）
                </span>
                <span className="text-slate-400">与生成脚本中的 Matplotlib 图像一致</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Figure 1: Cost Structure Breakdown (English) */}
                <EnglishCostBarPlot result={result} />

                {/* Figure 2: Solver Convergence Trajectory (English) */}
                <EnglishConvergencePlot history={result.solverStats.convergenceHistory} />

                {/* Figure 3: Lane Flow vs. Capacity Utilization (English) */}
                <EnglishLaneFlowPlot lanes={activeLanesForChart} />

                {/* Figure 4: Optimal Network Flow Topology (English) */}
                <EnglishTopologyPlot nodes={nodes} edges={edges} result={result} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* --- Strictly English-labeled Output Plots matching the Python matplotlib code --- */

const EnglishCostBarPlot: React.FC<{ result: OptimizationResult }> = ({ result }) => {
  const items = [
    { label: 'Procurement', value: result.procurementCost, color: '#0F766E' },
    { label: 'Ops & Mfg', value: result.productionCost, color: '#0284C7' },
    { label: 'Fixed Facility', value: result.fixedFacilityCost, color: '#475569' },
    { label: 'Transport', value: result.transportCost, color: '#D97706' },
    { label: 'Inventory', value: result.inventoryCost, color: '#7C3AED' },
  ];
  const maxV = Math.max(...items.map((i) => i.value), 1) * 1.15;
  const w = 460;
  const h = 230;
  const padL = 52;
  const padR = 16;
  const padT = 36;
  const padB = 42;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const barW = 40;

  return (
    <div className="border border-slate-200 rounded-lg p-3 bg-[#FAFBFD]">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
        <text x={w / 2} y={18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Cost Structure Breakdown
        </text>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const val = t * maxV;
          const y = padT + chartH - t * chartH;
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                {Math.round(val)}
              </text>
            </g>
          );
        })}
        {/* Y-Axis Label */}
        <text
          x={14}
          y={padT + chartH / 2}
          textAnchor="middle"
          fontSize="9.5"
          fill="#475569"
          transform={`rotate(-90 14 ${padT + chartH / 2})`}
        >
          Cost (10k CNY)
        </text>
        {/* X-Axis Label */}
        <text x={padL + chartW / 2} y={h - 6} textAnchor="middle" fontSize="9.5" fill="#475569">
          Cost Component
        </text>

        {items.map((item, idx) => {
          const slotW = chartW / items.length;
          const x = padL + idx * slotW + (slotW - barW) / 2;
          const bh = (item.value / maxV) * chartH;
          const y = padT + chartH - bh;
          return (
            <g key={item.label}>
              <rect x={x} y={y} width={barW} height={bh} rx={3} fill={item.color} />
              <text
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
                fontSize="8.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#1E293B"
              >
                {item.value.toFixed(1)}
              </text>
              <text x={x + barW / 2} y={padT + chartH + 14} textAnchor="middle" fontSize="8.5" fill="#475569">
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(${w - 132}, 26)`}>
          <rect x={0} y={0} width={118} height={18} rx={3} fill="#FFFFFF" stroke="#E2E8F0" />
          <circle cx={10} cy={9} r={3.5} fill="#0F766E" />
          <text x={18} y={12} fontSize="8" fill="#334155">
            Total: {result.totalCost.toFixed(1)} (10k CNY)
          </text>
        </g>
      </svg>
    </div>
  );
};

const EnglishConvergencePlot: React.FC<{
  history: { iter: number; upperBound: number; lowerBound: number }[];
}> = ({ history }) => {
  const w = 460;
  const h = 230;
  const padL = 54;
  const padR = 16;
  const padT = 36;
  const padB = 40;
  const allVals = history.flatMap((p) => [p.upperBound, p.lowerBound]);
  const maxV = Math.max(...allVals, 1) * 1.03;
  const minV = Math.min(...allVals, 0) * 0.97;
  const xPos = (i: number) => padL + (i / Math.max(1, history.length - 1)) * (w - padL - padR);
  const yPos = (v: number) => h - padB - ((v - minV) / Math.max(1, maxV - minV)) * (h - padT - padB);

  const upperPath = history
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.upperBound).toFixed(1)}`)
    .join(' ');
  const lowerPath = history
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.lowerBound).toFixed(1)}`)
    .join(' ');

  return (
    <div className="border border-slate-200 rounded-lg p-3 bg-[#FAFBFD]">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
        <text x={w / 2} y={18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Solver Convergence Trajectory
        </text>
        {[0, 0.5, 1].map((t) => {
          const val = minV + t * (maxV - minV);
          const y = yPos(val);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                {Math.round(val)}
              </text>
            </g>
          );
        })}
        <text
          x={14}
          y={padT + (h - padT - padB) / 2}
          textAnchor="middle"
          fontSize="9.5"
          fill="#475569"
          transform={`rotate(-90 14 ${padT + (h - padT - padB) / 2})`}
        >
          Objective Value (10k CNY)
        </text>
        <text x={(padL + w - padR) / 2} y={h - 6} textAnchor="middle" fontSize="9.5" fill="#475569">
          Iteration
        </text>

        <path d={upperPath} fill="none" stroke="#0F766E" strokeWidth="2.2" />
        <path d={lowerPath} fill="none" stroke="#64748B" strokeWidth="1.8" strokeDasharray="4 3" />
        {history.map((p, i) => (
          <g key={p.iter}>
            <circle cx={xPos(i)} cy={yPos(p.upperBound)} r={3} fill="#0F766E" />
            <text x={xPos(i)} y={h - 22} textAnchor="middle" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
              {p.iter}
            </text>
          </g>
        ))}

        {/* Legend */}
        <g transform={`translate(${w - 180}, 28)`}>
          <rect x={0} y={0} width={166} height={34} rx={4} fill="#FFFFFF" stroke="#E2E8F0" />
          <line x1={8} y1={11} x2={24} y2={11} stroke="#0F766E" strokeWidth="2" />
          <text x={28} y={14} fontSize="8" fill="#334155">
            Upper Bound (Feasible)
          </text>
          <line x1={8} y1={24} x2={24} y2={24} stroke="#64748B" strokeWidth="1.8" strokeDasharray="3 2" />
          <text x={28} y={27} fontSize="8" fill="#334155">
            Lower Bound (LP Relaxation)
          </text>
        </g>
      </svg>
    </div>
  );
};

const EnglishLaneFlowPlot: React.FC<{
  lanes: { label: string; flow: number; capacity: number }[];
}> = ({ lanes }) => {
  const w = 460;
  const h = 230;
  const padL = 52;
  const padR = 16;
  const padT = 36;
  const padB = 48;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const maxV = Math.max(...lanes.map((l) => Math.max(l.capacity, l.flow)), 100) * 1.12;

  return (
    <div className="border border-slate-200 rounded-lg p-3 bg-[#FAFBFD]">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
        <text x={w / 2} y={18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Lane Flow vs. Capacity Utilization
        </text>
        {[0, 0.5, 1].map((t) => {
          const val = t * maxV;
          const y = padT + chartH - t * chartH;
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                {Math.round(val)}
              </text>
            </g>
          );
        })}
        <text
          x={14}
          y={padT + chartH / 2}
          textAnchor="middle"
          fontSize="9.5"
          fill="#475569"
          transform={`rotate(-90 14 ${padT + chartH / 2})`}
        >
          Flow Volume (Units)
        </text>
        <text x={padL + chartW / 2} y={h - 6} textAnchor="middle" fontSize="9.5" fill="#475569">
          Transport Corridor
        </text>

        {lanes.map((ln, i) => {
          const slotW = chartW / Math.max(1, lanes.length);
          const barW = Math.min(28, slotW * 0.62);
          const x = padL + i * slotW + (slotW - barW) / 2;
          const capH = (ln.capacity / maxV) * chartH;
          const flH = (ln.flow / maxV) * chartH;
          return (
            <g key={ln.label}>
              <rect x={x} y={padT + chartH - capH} width={barW} height={capH} rx={2} fill="#E2E8F0" />
              <rect x={x} y={padT + chartH - flH} width={barW} height={flH} rx={2} fill="#0F766E" />
              <text
                x={x + barW / 2}
                y={padT + chartH + 14}
                textAnchor="middle"
                fontSize="7.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#475569"
              >
                {ln.label}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(${w - 135}, 26)`}>
          <rect x={0} y={0} width={122} height={32} rx={4} fill="#FFFFFF" stroke="#E2E8F0" />
          <rect x={8} y={7} width={9} height={7} fill="#E2E8F0" />
          <text x={22} y={13} fontSize="8" fill="#334155">
            Lane Capacity
          </text>
          <rect x={8} y={19} width={9} height={7} fill="#0F766E" />
          <text x={22} y={25} fontSize="8" fill="#334155">
            Optimal Flow
          </text>
        </g>
      </svg>
    </div>
  );
};

const EnglishTopologyPlot: React.FC<{
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
}> = ({ nodes, edges, result }) => {
  const w = 460;
  const h = 230;
  const padL = 36;
  const padR = 16;
  const padT = 34;
  const padB = 34;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const mapX = (x: number) => padL + (x / 1000) * (w - padL - padR);
  const mapY = (y: number) => padT + (y / 560) * (h - padT - padB);

  return (
    <div className="border border-slate-200 rounded-lg p-3 bg-[#FAFBFD]">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
        <text x={w / 2} y={18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Optimal Network Flow Topology
        </text>
        <text
          x={12}
          y={h / 2}
          textAnchor="middle"
          fontSize="9"
          fill="#475569"
          transform={`rotate(-90 12 ${h / 2})`}
        >
          Spatial Coordinate Y
        </text>
        <text x={w / 2} y={h - 6} textAnchor="middle" fontSize="9" fill="#475569">
          Supply Echelon (Supplier -&gt; Customer)
        </text>

        {edges.map((e) => {
          const s = nodeMap.get(e.source);
          const t = nodeMap.get(e.target);
          if (!s || !t) return null;
          const fl = result.edgeFlows[e.id] || 0;
          if (fl <= 0) return null;
          return (
            <line
              key={e.id}
              x1={mapX(s.x)}
              y1={mapY(s.y)}
              x2={mapX(t.x)}
              y2={mapY(t.y)}
              stroke="#0F766E"
              strokeOpacity={0.7}
              strokeWidth={Math.max(1, Math.min(3, fl / 900))}
            />
          );
        })}

        {nodes.map((n) => {
          const fill =
            n.tier === 'supplier'
              ? '#0F766E'
              : n.tier === 'customer'
              ? '#334155'
              : n.isOpen && !n.disrupted
              ? '#2563EB'
              : '#CBD5E1';
          return (
            <g key={n.id}>
              <circle cx={mapX(n.x)} cy={mapY(n.y)} r={9} fill={fill} />
              <text
                x={mapX(n.x)}
                y={mapY(n.y) + 2.5}
                textAnchor="middle"
                fontSize="6.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill="#FFFFFF"
              >
                {n.code}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(${padL}, ${padT - 8})`}>
          <circle cx={4} cy={0} r={3.5} fill="#0F766E" />
          <text x={11} y={2.5} fontSize="7.5" fill="#475569">
            Supplier
          </text>
          <circle cx={62} cy={0} r={3.5} fill="#2563EB" />
          <text x={69} y={2.5} fontSize="7.5" fill="#475569">
            Open Facility
          </text>
          <circle cx={136} cy={0} r={3.5} fill="#CBD5E1" />
          <text x={143} y={2.5} fontSize="7.5" fill="#475569">
            Closed
          </text>
          <circle cx={184} cy={0} r={3.5} fill="#334155" />
          <text x={191} y={2.5} fontSize="7.5" fill="#475569">
            Customer
          </text>
        </g>
      </svg>
    </div>
  );
};
