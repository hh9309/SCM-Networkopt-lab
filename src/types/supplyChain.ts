export type NodeTier = 'supplier' | 'plant' | 'rdc' | 'warehouse' | 'customer';

export type TransportMode = 'road' | 'rail' | 'sea_air';

export type RegionZone = '华北' | '华东' | '华南' | '华中' | '西南' | '跨境港';

export type ModuleId =
  | '01'
  | '02'
  | '03'
  | '04'
  | '05'
  | '06'
  | '07'
  | '08'
  | '09'
  | '10'
  | '11';

export interface NetworkNode {
  id: string;
  code: string;
  name: string;
  tier: NodeTier;
  region: RegionZone;
  x: number; // 0..1000 canvas space
  y: number; // 0..560 canvas space
  capacity: number; // max units per period
  demand: number; // >0 for customer nodes
  supply: number; // >0 for supplier nodes
  fixedCost: number; // 万元 / period
  unitProcCost: number; // 元 / unit (procurement, manufacturing, or handling)
  holdingRate: number; // 元 / unit / period
  leadTimeDays: number;
  safetyStockDays: number;
  isCandidate: boolean;
  isOpen: boolean;
  disrupted: boolean;
}

export interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  mode: TransportMode;
  distanceKm: number;
  unitCostPerKm: number; // 元 / unit / km (scaled realistically)
  capacity: number;
  transitDays: number;
  disrupted: boolean;
  co2PerUnitKm: number; // kg CO2 / unit / 100km
}

export interface SupplyChainCase {
  id: string;
  industry: '汽车制造' | '消费电子' | '新零售快消' | '医药冷链' | '生鲜食品' | '跨境电商';
  title: string;
  subtitle: string;
  description: string;
  unitName: string;
  serviceLevelTarget: number;
  demandStdDevRatio: number;
  keyChallenge: string;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
}

export interface GlobalSlicers {
  tiers: NodeTier[];
  regions: RegionZone[];
  modes: TransportMode[];
  statusFilter: 'all' | 'active' | 'candidate' | 'bottleneck' | 'disrupted';
  searchQuery: string;
}

export interface BottleneckItem {
  id: string;
  type: 'node' | 'edge';
  name: string;
  utilization: number;
  reason: string;
}

export interface ShortestPathResult {
  customerId: string;
  customerName: string;
  originName: string;
  pathNodeIds: string[];
  pathEdgeIds: string[];
  pathNames: string[];
  totalDistKm: number;
  totalUnitCost: number;
  leadTimeDays: number;
}

export interface InventoryNodeMetric {
  nodeId: string;
  code: string;
  name: string;
  tier: NodeTier;
  region: RegionZone;
  throughput: number;
  leadTimeDays: number;
  safetyStock: number;
  cycleStock: number;
  reorderPoint: number;
  holdingCost: number;
  poolingSavingPct: number;
}

export interface VrpRoute {
  hubId: string;
  hubName: string;
  vehicleId: string;
  stops: string[];
  stopNames: string[];
  loadUnits: number;
  capacityUnits: number;
  totalDistanceKm: number;
  estimatedCost: number;
}

export interface ConvergencePoint {
  iter: number;
  upperBound: number;
  lowerBound: number;
}

export interface FacilityCurvePoint {
  facilityCount: number;
  totalCost: number;
  fixedCost: number;
  transportAndOpCost: number;
  fillRate: number;
  openedNames: string[];
}

export interface ParetoPoint {
  id: string;
  label: string;
  facilityCount: number;
  totalCost: number;
  avgLeadTimeDays: number;
  fillRate: number;
  isParetoOptimal: boolean;
  isCurrent: boolean;
}

export interface OptimizationResult {
  feasible: boolean;
  unmetDemand: number;
  totalDemand: number;
  totalDelivered: number;
  fillRate: number;
  totalCost: number; // 万元
  procurementCost: number; // 万元
  productionCost: number; // 万元
  fixedFacilityCost: number; // 万元
  transportCost: number; // 万元
  inventoryCost: number; // 万元
  totalCo2Tons: number;
  avgLeadTimeDays: number;
  edgeFlows: Record<string, number>;
  nodeThroughputs: Record<string, number>;
  nodeUtilizations: Record<string, number>;
  bottlenecks: BottleneckItem[];
  shortestPaths: ShortestPathResult[];
  inventoryMetrics: InventoryNodeMetric[];
  vrpRoutes: VrpRoute[];
  solverStats: {
    algorithm: string;
    iterations: number;
    solveTimeMs: number;
    gapPct: number;
    convergenceHistory: ConvergencePoint[];
  };
}

export interface SimulationParams {
  demandMultiplier: number; // 0.6 .. 1.6
  transportCostMultiplier: number; // 0.7 .. 1.8
  serviceLevel: number; // 0.90 .. 0.995
  vehicleCapacity: number; // units per truck
  solverMethod: 'min_cost_flow' | 'cflp_exact' | 'p_median' | 'heuristic_sa';
  maxOpenFacilities: number;
}

export interface ScenarioSnapshot {
  id: string;
  name: string;
  timestamp: string;
  totalCost: number;
  fixedFacilityCost: number;
  transportCost: number;
  inventoryCost: number;
  fillRate: number;
  avgLeadTimeDays: number;
  totalCo2Tons: number;
  openCount: number;
}

export interface AiDiagnosisResponse {
  executiveSummary: string;
  bottleneckInsights: {
    target: string;
    severity: '高风险' | '中风险' | '低风险';
    finding: string;
    action: string;
  }[];
  costOptimizationLevers: {
    lever: string;
    estimatedSavingPct: string;
    rationale: string;
  }[];
  strategicRecommendations: string[];
}
