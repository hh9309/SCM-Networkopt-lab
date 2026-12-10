import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Code2,
  Compass,
  FileText,
  Layers,
  MapPin,
  Menu,
  Network,
  RotateCcw,
  Route,
  Sigma,
  X,
} from 'lucide-react';
import { ALL_MODES, ALL_TIERS, GlobalSlicerBar } from './components/GlobalSlicerBar';
import { Module01Model } from './components/modules/Module01Model';
import { Module02Cases } from './components/modules/Module02Cases';
import { Module03Topology } from './components/modules/Module03Topology';
import { Module04Location } from './components/modules/Module04Location';
import { Module05Routing } from './components/modules/Module05Routing';
import { Module06Inventory } from './components/modules/Module06Inventory';
import { Module07CostAnalysis } from './components/modules/Module07CostAnalysis';
import { Module08Simulation } from './components/modules/Module08Simulation';
import { Module09PythonSolver } from './components/modules/Module09PythonSolver';
import { Module10AiDiagnosis } from './components/modules/Module10AiDiagnosis';
import { Module11Report } from './components/modules/Module11Report';
import { SUPPLY_CHAIN_CASES } from './data/cases';
import { optimizeFacilitySelection, runMinCostFlow } from './engine/optimizer';
import {
  GlobalSlicers,
  ModuleId,
  NetworkEdge,
  NetworkNode,
  RegionZone,
  ScenarioSnapshot,
  SimulationParams,
  SupplyChainCase,
} from './types/supplyChain';

const NAV_ITEMS: { id: ModuleId; label: string; group: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: '03', label: '网络拓扑与结构设计', group: '网络建模与案例', icon: Network },
  { id: '02', label: '六大实战案例库', group: '网络建模与案例', icon: BookOpen },
  { id: '01', label: '网络优化代数模型', group: '网络建模与案例', icon: Sigma },
  { id: '04', label: '设施选址与布局优化', group: '运筹优化决策', icon: MapPin },
  { id: '05', label: '物流路径与运输优化', group: '运筹优化决策', icon: Route },
  { id: '06', label: '多级库存与节点协同', group: '运筹优化决策', icon: Layers },
  { id: '07', label: '网络成本与效率分析', group: '评估与情景推演', icon: BarChart3 },
  { id: '08', label: '网络仿真与情景推演', group: '评估与情景推演', icon: Activity },
  { id: '09', label: 'Python网络求解引擎', group: '求解与智能决策', icon: Code2 },
  { id: '10', label: 'AI网络诊断与智能决策', group: '求解与智能决策', icon: BrainCircuit },
  { id: '11', label: '优化报告与方案导出', group: '求解与智能决策', icon: FileText },
];

const NAV_GROUPS = ['网络建模与案例', '运筹优化决策', '评估与情景推演', '求解与智能决策'];

const STORAGE_KEY = 'sc_net_lab_state_v1';

const VALID_TIERS = new Set(['supplier', 'plant', 'rdc', 'warehouse', 'customer']);
const VALID_MODES = new Set(['road', 'rail', 'sea_air']);

function loadValidatedWorkspace(): {
  caseId: string;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
} {
  const fallback = SUPPLY_CHAIN_CASES[0];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { caseId: fallback.id, nodes: fallback.nodes, edges: fallback.edges };
    const parsed = JSON.parse(raw);
    const matchedCase = SUPPLY_CHAIN_CASES.find((c) => c.id === parsed?.activeCaseId);
    if (!matchedCase) {
      return { caseId: fallback.id, nodes: fallback.nodes, edges: fallback.edges };
    }
    const validNodes =
      Array.isArray(parsed.nodes) &&
      parsed.nodes.length > 0 &&
      parsed.nodes.every(
        (n: unknown): n is NetworkNode =>
          typeof n === 'object' &&
          n !== null &&
          typeof (n as NetworkNode).id === 'string' &&
          VALID_TIERS.has((n as NetworkNode).tier) &&
          typeof (n as NetworkNode).x === 'number' &&
          typeof (n as NetworkNode).y === 'number'
      );
    const validEdges =
      Array.isArray(parsed.edges) &&
      parsed.edges.length > 0 &&
      parsed.edges.every(
        (e: unknown): e is NetworkEdge =>
          typeof e === 'object' &&
          e !== null &&
          typeof (e as NetworkEdge).id === 'string' &&
          typeof (e as NetworkEdge).source === 'string' &&
          typeof (e as NetworkEdge).target === 'string' &&
          VALID_MODES.has((e as NetworkEdge).mode)
      );
    if (!validNodes || !validEdges) {
      return {
        caseId: matchedCase.id,
        nodes: matchedCase.nodes,
        edges: matchedCase.edges,
      };
    }
    return {
      caseId: matchedCase.id,
      nodes: parsed.nodes,
      edges: parsed.edges,
    };
  } catch {
    return { caseId: fallback.id, nodes: fallback.nodes, edges: fallback.edges };
  }
}

export default function App() {
  const [initialWorkspace] = useState(loadValidatedWorkspace);
  const [activeModule, setActiveModule] = useState<ModuleId>('03');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [activeCaseId, setActiveCaseId] = useState<string>(initialWorkspace.caseId);

  const activeCase = useMemo(
    () => SUPPLY_CHAIN_CASES.find((c) => c.id === activeCaseId) || SUPPLY_CHAIN_CASES[0],
    [activeCaseId]
  );

  const [nodes, setNodes] = useState<NetworkNode[]>(initialWorkspace.nodes);
  const [edges, setEdges] = useState<NetworkEdge[]>(initialWorkspace.edges);

  const [params, setParams] = useState<SimulationParams>(() => ({
    demandMultiplier: 1.0,
    transportCostMultiplier: 1.0,
    serviceLevel: activeCase.serviceLevelTarget,
    vehicleCapacity: 700,
    solverMethod: 'min_cost_flow',
    maxOpenFacilities: 4,
  }));

  const availableRegions = useMemo(() => {
    const set = new Set<RegionZone>();
    nodes.forEach((n) => set.add(n.region));
    return Array.from(set);
  }, [nodes]);

  const [slicers, setSlicers] = useState<GlobalSlicers>(() => ({
    tiers: ALL_TIERS,
    regions: Array.from(new Set(initialWorkspace.nodes.map((n) => n.region))),
    modes: ALL_MODES,
    statusFilter: 'all',
    searchQuery: '',
  }));

  const [snapshots, setSnapshots] = useState<ScenarioSnapshot[]>([]);

  // Persist workspace locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ activeCaseId, nodes, edges })
      );
    } catch {
      // ignore
    }
  }, [activeCaseId, nodes, edges]);

  // Real-time Min-Cost Flow + Inventory + Routing optimization result
  const result = useMemo(
    () => runMinCostFlow(nodes, edges, params, activeCase.demandStdDevRatio),
    [nodes, edges, params, activeCase.demandStdDevRatio]
  );

  // Facility location trade-off curve for Module 04
  const facilityAnalysis = useMemo(
    () => optimizeFacilitySelection(nodes, edges, params, activeCase.demandStdDevRatio),
    [nodes, edges, params, activeCase.demandStdDevRatio]
  );

  // Initialize baseline snapshot whenever case changes and snapshots empty
  useEffect(() => {
    if (snapshots.length === 0) {
      setSnapshots([
        {
          id: `base-${Date.now()}`,
          name: '基准网络方案',
          timestamp: new Date().toLocaleTimeString('zh-CN'),
          totalCost: result.totalCost,
          fixedFacilityCost: result.fixedFacilityCost,
          transportCost: result.transportCost,
          inventoryCost: result.inventoryCost,
          fillRate: result.fillRate,
          avgLeadTimeDays: result.avgLeadTimeDays,
          totalCo2Tons: result.totalCo2Tons,
          openCount: nodes.filter((n) => n.isOpen && n.isCandidate).length,
        },
      ]);
    }
  }, [activeCaseId]);

  const handleLoadCase = (item: SupplyChainCase) => {
    const clonedNodes = item.nodes.map((n) => ({ ...n }));
    const clonedEdges = item.edges.map((e) => ({ ...e }));
    setActiveCaseId(item.id);
    setNodes(clonedNodes);
    setEdges(clonedEdges);
    setParams({
      demandMultiplier: 1.0,
      transportCostMultiplier: 1.0,
      serviceLevel: item.serviceLevelTarget,
      vehicleCapacity: 700,
      solverMethod: 'min_cost_flow',
      maxOpenFacilities: 4,
    });
    const regs = Array.from(new Set(clonedNodes.map((n) => n.region)));
    setSlicers({
      tiers: ALL_TIERS,
      regions: regs,
      modes: ALL_MODES,
      statusFilter: 'all',
      searchQuery: '',
    });
    const baseRes = runMinCostFlow(
      clonedNodes,
      clonedEdges,
      {
        demandMultiplier: 1.0,
        transportCostMultiplier: 1.0,
        serviceLevel: item.serviceLevelTarget,
        vehicleCapacity: 700,
        solverMethod: 'min_cost_flow',
        maxOpenFacilities: 4,
      },
      item.demandStdDevRatio
    );
    setSnapshots([
      {
        id: `base-${Date.now()}`,
        name: '基准网络方案',
        timestamp: new Date().toLocaleTimeString('zh-CN'),
        totalCost: baseRes.totalCost,
        fixedFacilityCost: baseRes.fixedFacilityCost,
        transportCost: baseRes.transportCost,
        inventoryCost: baseRes.inventoryCost,
        fillRate: baseRes.fillRate,
        avgLeadTimeDays: baseRes.avgLeadTimeDays,
        totalCo2Tons: baseRes.totalCo2Tons,
        openCount: clonedNodes.filter((n) => n.isOpen && n.isCandidate).length,
      },
    ]);
    setActiveModule('03');
  };

  const handleRunFacilityOptimization = () => {
    const { bestOpenIds } = facilityAnalysis;
    const openSet = new Set(bestOpenIds);
    setNodes((prev) =>
      prev.map((n) =>
        n.isCandidate && (n.tier === 'rdc' || n.tier === 'warehouse')
          ? { ...n, isOpen: openSet.has(n.id) }
          : n
      )
    );
  };

  const handleExecuteSolver = (): NetworkNode[] => {
    if (
      params.solverMethod === 'cflp_exact' ||
      params.solverMethod === 'p_median' ||
      params.solverMethod === 'heuristic_sa'
    ) {
      const { bestOpenIds } = facilityAnalysis;
      const openSet = new Set(bestOpenIds);
      const nextNodes = nodes.map((n) =>
        n.isCandidate && (n.tier === 'rdc' || n.tier === 'warehouse')
          ? { ...n, isOpen: openSet.has(n.id) }
          : n
      );
      setNodes(nextNodes);
      return nextNodes;
    }
    return nodes;
  };

  const handleSaveSnapshot = (name: string) => {
    setSnapshots((prev) => [
      ...prev,
      {
        id: `snap-${Date.now()}`,
        name,
        timestamp: new Date().toLocaleTimeString('zh-CN'),
        totalCost: result.totalCost,
        fixedFacilityCost: result.fixedFacilityCost,
        transportCost: result.transportCost,
        inventoryCost: result.inventoryCost,
        fillRate: result.fillRate,
        avgLeadTimeDays: result.avgLeadTimeDays,
        totalCo2Tons: result.totalCo2Tons,
        openCount: nodes.filter((n) => n.isOpen && n.isCandidate).length,
      },
    ]);
  };

  const showSlicers = ['03', '04', '05', '07', '08'].includes(activeModule);

  const currentNavItem = NAV_ITEMS.find((i) => i.id === activeModule);

  return (
    <div className="min-h-screen flex bg-[#F8FAFB] text-slate-800">
      {/* Left Sidebar Navigation (Fixed 264px on Desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/90 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Lockup */}
        <div className="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-base tracking-tight">
              <Compass className="w-4 h-4 text-teal-700 shrink-0" />
              <span>供应链网络实验室</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              网络设计 · 选址 · 物流协同决策
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-700"
            aria-label="关闭导航"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Modules List */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group}>
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-slate-400">
                {group}
              </div>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveModule(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors text-left cursor-pointer ${
                        active
                          ? 'bg-teal-50/80 text-teal-800 font-medium'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] w-4 shrink-0 ${
                          active ? 'text-teal-700 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {item.id}
                      </span>
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? 'text-teal-700' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Active Case Reset */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-2.5">
          <div className="text-[11px] text-slate-400">当前实验案例</div>
          <div className="text-xs font-medium text-slate-800 truncate">{activeCase.title}</div>
          <button
            type="button"
            onClick={() => handleLoadCase(activeCase)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> 重置案例初始拓扑
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 z-30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Contextual Top Bar (Single Row) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200/90 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="打开菜单"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0 truncate">
              <span className="font-medium text-slate-900 whitespace-nowrap">
                {currentNavItem?.id}. {currentNavItem?.label}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate hidden sm:inline">{activeCase.industry} · {activeCase.title}</span>
            </div>
          </div>

          {/* Live Compact Metrics + Quick Case Switcher */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden md:flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600">
              <span>
                总成本 <strong className="text-slate-900">{result.totalCost.toFixed(1)}万</strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>
                满足率{' '}
                <strong className={result.feasible ? 'text-emerald-700' : 'text-red-600'}>
                  {result.fillRate}%
                </strong>
              </span>
            </div>

            <select
              value={activeCase.id}
              onChange={(e) => {
                const found = SUPPLY_CHAIN_CASES.find((c) => c.id === e.target.value);
                if (found) handleLoadCase(found);
              }}
              aria-label="快速切换行业案例"
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-600 cursor-pointer"
            >
              {SUPPLY_CHAIN_CASES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.industry}：{c.title.slice(0, 12)}…
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {/* Global Slicers on Analytical/Network Views */}
          {showSlicers && (
            <GlobalSlicerBar
              slicers={slicers}
              onChange={setSlicers}
              availableRegions={availableRegions}
            />
          )}

          {activeModule === '01' && (
            <Module01Model
              activeCase={activeCase}
              nodes={nodes}
              edges={edges}
              result={result}
              params={params}
              onJumpToModule={(id) => setActiveModule(id)}
            />
          )}

          {activeModule === '02' && (
            <Module02Cases activeCaseId={activeCase.id} onSelectCase={handleLoadCase} />
          )}

          {activeModule === '03' && (
            <Module03Topology
              nodes={nodes}
              edges={edges}
              result={result}
              slicers={slicers}
              unitName={activeCase.unitName}
              onUpdateNode={(updated) =>
                setNodes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
              }
              onAddNode={(created) => setNodes((prev) => [...prev, created])}
              onDeleteNode={(id) => {
                setNodes((prev) => prev.filter((n) => n.id !== id));
                setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id));
              }}
              onUpdateEdge={(updated) =>
                setEdges((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
              }
              onAddEdge={(created) => setEdges((prev) => [...prev, created])}
              onDeleteEdge={(id) => setEdges((prev) => prev.filter((e) => e.id !== id))}
              onMoveNode={(id, x, y) =>
                setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)))
              }
            />
          )}

          {activeModule === '04' && (
            <Module04Location
              nodes={nodes}
              edges={edges}
              result={result}
              slicers={slicers}
              curve={facilityAnalysis.curve}
              paretoPoints={facilityAnalysis.paretoPoints}
              unitName={activeCase.unitName}
              onToggleFacility={(id) =>
                setNodes((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, isOpen: !n.isOpen } : n))
                )
              }
              onRunFacilityOptimization={handleRunFacilityOptimization}
            />
          )}

          {activeModule === '05' && (
            <Module05Routing
              nodes={nodes}
              edges={edges}
              result={result}
              slicers={slicers}
              params={params}
              unitName={activeCase.unitName}
              onUpdateParams={(next) => setParams((p) => ({ ...p, ...next }))}
            />
          )}

          {activeModule === '06' && (
            <Module06Inventory
              result={result}
              params={params}
              unitName={activeCase.unitName}
              onUpdateParams={(next) => setParams((p) => ({ ...p, ...next }))}
            />
          )}

          {activeModule === '07' && (
            <Module07CostAnalysis
              nodes={nodes}
              edges={edges}
              result={result}
              slicers={slicers}
              unitName={activeCase.unitName}
            />
          )}

          {activeModule === '08' && (
            <Module08Simulation
              nodes={nodes}
              edges={edges}
              result={result}
              slicers={slicers}
              params={params}
              snapshots={snapshots}
              unitName={activeCase.unitName}
              onUpdateParams={(next) => setParams((p) => ({ ...p, ...next }))}
              onToggleNodeDisruption={(id) =>
                setNodes((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, disrupted: !n.disrupted } : n))
                )
              }
              onToggleEdgeDisruption={(id) =>
                setEdges((prev) =>
                  prev.map((e) => (e.id === id ? { ...e, disrupted: !e.disrupted } : e))
                )
              }
              onSaveSnapshot={handleSaveSnapshot}
              onResetDisruptions={() => {
                setNodes((prev) => prev.map((n) => ({ ...n, disrupted: false })));
                setEdges((prev) => prev.map((e) => ({ ...e, disrupted: false })));
                setParams((p) => ({
                  ...p,
                  demandMultiplier: 1.0,
                  transportCostMultiplier: 1.0,
                }));
              }}
            />
          )}

          {activeModule === '09' && (
            <Module09PythonSolver
              activeCase={activeCase}
              nodes={nodes}
              edges={edges}
              result={result}
              params={params}
              onUpdateParams={(next) => setParams((p) => ({ ...p, ...next }))}
              onExecuteSolver={handleExecuteSolver}
            />
          )}

          {activeModule === '10' && (
            <Module10AiDiagnosis
              activeCase={activeCase}
              nodes={nodes}
              edges={edges}
              result={result}
              params={params}
            />
          )}

          {activeModule === '11' && (
            <Module11Report
              activeCase={activeCase}
              nodes={nodes}
              edges={edges}
              result={result}
              params={params}
            />
          )}
        </main>
      </div>
    </div>
  );
}
