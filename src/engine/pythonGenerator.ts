import { NetworkEdge, NetworkNode, SimulationParams, SupplyChainCase } from '../types/supplyChain';
import { getEdgeUnitCost } from './optimizer';

const TIER_EN: Record<string, string> = {
  supplier: 'Supplier',
  plant: 'Plant',
  rdc: 'RDC',
  warehouse: 'Warehouse',
  customer: 'Customer',
};

function toPythonLiteral(val: unknown, indent = 4, level = 1): string {
  const pad = ' '.repeat(indent * level);
  const nextPad = ' '.repeat(indent * (level + 1));

  if (val === null || val === undefined) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : '0';
  if (typeof val === 'string') return JSON.stringify(val);

  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    const items = val.map((item) => `${nextPad}${toPythonLiteral(item, indent, level + 1)}`);
    return `[\n${items.join(',\n')}\n${pad}]`;
  }

  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    const items = entries.map(
      ([k, v]) => `${nextPad}${JSON.stringify(k)}: ${toPythonLiteral(v, indent, level + 1)}`
    );
    return `{\n${items.join(',\n')}\n${pad}}`;
  }

  return String(val);
}

export function generatePythonSolverCode(
  activeCase: SupplyChainCase,
  nodes: NetworkNode[],
  edges: NetworkEdge[],
  params: SimulationParams
): string {
  const suppliers = nodes.filter((n) => n.tier === 'supplier' && !n.disrupted);
  const facilities = nodes.filter(
    (n) => (n.tier === 'plant' || n.tier === 'rdc' || n.tier === 'warehouse') && !n.disrupted
  );
  const customers = nodes.filter((n) => n.tier === 'customer' && !n.disrupted);
  const activeEdges = edges.filter((e) => !e.disrupted);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const methodTitle =
    params.solverMethod === 'cflp_exact'
      ? 'Capacitated Facility Location MILP (CFLP)'
      : params.solverMethod === 'p_median'
      ? `P-Median Location & Network Flow (P = ${params.maxOpenFacilities})`
      : params.solverMethod === 'heuristic_sa'
      ? 'Simulated Annealing + Min-Cost Flow Hybrid'
      : 'Multi-Echelon Min-Cost Network Flow LP (MCNF)';

  const suppliersPy = toPythonLiteral(
    suppliers.map((s) => ({
      id: s.id,
      code: s.code,
      cap: s.supply || s.capacity,
      cost: s.unitProcCost,
      x: s.x,
      y: s.y,
    }))
  );

  const facilitiesPy = toPythonLiteral(
    facilities.map((f) => ({
      id: f.id,
      code: f.code,
      tier: TIER_EN[f.tier] || f.tier,
      cap: f.capacity,
      fixed_cost_yuan: f.fixedCost * 10000,
      proc_cost: f.unitProcCost,
      holding_rate: f.holdingRate,
      is_open: Boolean(f.isOpen),
      x: f.x,
      y: f.y,
    }))
  );

  const customersPy = toPythonLiteral(
    customers.map((c) => ({
      id: c.id,
      code: c.code,
      demand: Math.round(c.demand * params.demandMultiplier),
      x: c.x,
      y: c.y,
    }))
  );

  return `# -*- coding: utf-8 -*-
"""
Supply Chain Network Optimization Script - ${methodTitle}
Case: ${activeCase.id}
External Dependencies: pip install pulp networkx matplotlib
Note: All Python booleans (True/False) and plot labels (titles, legends, axes) are strictly valid for Python 3.
"""

import pulp
import networkx as nx
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D


def solve_supply_chain_network():
    # 1. Initialize Optimization Problem
    prob = pulp.LpProblem("SupplyChain_Network_Optimization", pulp.LpMinimize)

    # 2. Network Nodes & Directed Lanes
    suppliers = ${suppliersPy}

    facilities = ${facilitiesPy}

    customers = ${customersPy}

    lanes = [
${activeEdges
  .map((e) => {
    const sCode = nodeMap.get(e.source)?.code || e.source;
    const tCode = nodeMap.get(e.target)?.code || e.target;
    return `        ("${e.source}", "${e.target}", "${sCode}->${tCode}", ${e.capacity}, ${getEdgeUnitCost(
      e,
      params.transportCostMultiplier
    ).toFixed(2)}, "${e.mode}")`;
  })
  .join(',\n')}
    ]

    # 3. Decision Variables
    # Continuous flow x[u, v] on lane (u, v)
    x = {
        (u, v): pulp.LpVariable(f"flow_{u}_{v}", lowBound=0, upBound=cap, cat="Continuous")
        for (u, v, label, cap, cost, mode) in lanes
    }

    # Binary facility opening variable y[i]
    y = {
        f["id"]: pulp.LpVariable(f"open_{f['id']}", cat="Binary")
        for f in facilities
    }

    # 4. Objective Function: Minimize Total Supply Chain Cost (CNY)
    fixed_cost_expr = pulp.lpSum(f["fixed_cost_yuan"] * y[f["id"]] for f in facilities)
    transport_cost_expr = pulp.lpSum(cost * x[(u, v)] for (u, v, label, cap, cost, mode) in lanes)

    proc_cost_expr = pulp.lpSum(
        s["cost"] * pulp.lpSum(x[(u, v)] for (u, v, _, _, _, _) in lanes if u == s["id"])
        for s in suppliers
    ) + pulp.lpSum(
        f["proc_cost"] * pulp.lpSum(x[(u, v)] for (u, v, _, _, _, _) in lanes if u == f["id"])
        for f in facilities
    )

    prob += fixed_cost_expr + proc_cost_expr + transport_cost_expr, "Total_Supply_Chain_Cost"

    # 5. Constraints
    # (a) Supplier Capacity Upper Bounds
    for s in suppliers:
        prob += (
            pulp.lpSum(x[(u, v)] for (u, v, _, _, _, _) in lanes if u == s["id"]) <= s["cap"],
            f"SupplyCap_{s['code']}",
        )

    # (b) Flow Conservation & Capacity Linking Constraints
    for f in facilities:
        fid = f["id"]
        inflow = pulp.lpSum(x[(u, v)] for (u, v, _, _, _, _) in lanes if v == fid)
        outflow = pulp.lpSum(x[(u, v)] for (u, v, _, _, _, _) in lanes if u == fid)
        prob += inflow == outflow, f"FlowBalance_{f['code']}"
        prob += inflow <= f["cap"] * y[fid], f"FacilityCap_{f['code']}"
${
  params.solverMethod === 'min_cost_flow'
    ? `        # Fix facility open status to current topology
        prob += y[fid] == (1 if f["is_open"] else 0), f"FixOpen_{f['code']}"`
    : params.solverMethod === 'p_median'
    ? `
    # (b2) P-Median Max Open Facilities Constraint
    prob += (
        pulp.lpSum(y[f["id"]] for f in facilities if f["tier"] in ("RDC", "Warehouse")) <= ${params.maxOpenFacilities},
        "P_Median_Max_Open",
    )`
    : ''
}

    # (c) Customer Demand Satisfaction
    for c in customers:
        prob += (
            pulp.lpSum(x[(u, v)] for (u, v, _, _, _, _) in lanes if v == c["id"]) == c["demand"],
            f"Demand_{c['code']}",
        )

    # 6. Solve MILP / LP
    status = prob.solve(pulp.PULP_CBC_CMD(msg=False))
    print("Solver Status:", pulp.LpStatus[status])

    fixed_val = (pulp.value(fixed_cost_expr) or 0.0) / 10000.0
    proc_val = (pulp.value(proc_cost_expr) or 0.0) / 10000.0
    trans_val = (pulp.value(transport_cost_expr) or 0.0) / 10000.0
    total_val = (pulp.value(prob.objective) or 0.0) / 10000.0

    print(f"Optimal Total Cost (10k CNY): {total_val:.2f}")
    print(f"  - Fixed Facility Cost (10k CNY): {fixed_val:.2f}")
    print(f"  - Procurement & Handling (10k CNY): {proc_val:.2f}")
    print(f"  - Transportation Cost (10k CNY): {trans_val:.2f}")

    opened = [f["code"] for f in facilities if (pulp.value(y[f["id"]]) or 0.0) > 0.5]
    print("Opened Facilities:", ", ".join(opened))

    for (u, v, label, cap, cost, mode) in lanes:
        flow_val = pulp.value(x[(u, v)]) or 0.0
        if flow_val > 1e-3:
            print(f"  Lane {label:12s} | Flow: {flow_val:7.1f} / Cap: {cap:5d} | Mode: {mode}")

    # 7. Plot Optimization Results (English Titles, Legends, and Axis Labels)
    plot_optimization_results(
        suppliers=suppliers,
        facilities=facilities,
        customers=customers,
        y=y,
        x=x,
        lanes=lanes,
        cost_parts={"Fixed": fixed_val, "Proc & Ops": proc_val, "Transport": trans_val},
    )
    return prob


def plot_optimization_results(suppliers, facilities, customers, y, x, lanes, cost_parts):
    fig, axes = plt.subplots(1, 3, figsize=(16, 5))

    # Figure 1: Cost Structure Breakdown Bar Chart
    ax1 = axes[0]
    categories = list(cost_parts.keys())
    values = list(cost_parts.values())
    colors = ["#475569", "#0F766E", "#D97706"]
    bars = ax1.bar(categories, values, color=colors, width=0.52)
    ax1.set_title("Cost Structure Breakdown", fontsize=11, fontweight="bold")
    ax1.set_xlabel("Cost Component", fontsize=9.5)
    ax1.set_ylabel("Cost (10k CNY)", fontsize=9.5)
    ax1.grid(axis="y", linestyle="--", alpha=0.4)
    ax1.legend(bars, categories, title="Components", fontsize=8, loc="upper right")

    # Figure 2: Active Lane Flow vs Capacity Allocation
    ax2 = axes[1]
    active_lanes = [
        (label, pulp.value(x[(u, v)]) or 0.0, cap)
        for (u, v, label, cap, _, _) in lanes
        if (pulp.value(x[(u, v)]) or 0.0) > 0
    ][:8]
    labels = [item[0] for item in active_lanes]
    flows = [item[1] for item in active_lanes]
    caps = [item[2] for item in active_lanes]
    idx = list(range(len(labels)))
    ax2.bar(idx, caps, color="#E2E8F0", width=0.55, label="Lane Capacity")
    ax2.bar(idx, flows, color="#0F766E", width=0.55, label="Optimal Flow")
    ax2.set_xticks(idx)
    ax2.set_xticklabels(labels, rotation=35, ha="right", fontsize=8)
    ax2.set_title("Lane Flow vs. Capacity Utilization", fontsize=11, fontweight="bold")
    ax2.set_xlabel("Transport Corridor", fontsize=9.5)
    ax2.set_ylabel("Flow Volume (Units)", fontsize=9.5)
    ax2.legend(fontsize=8, loc="upper right")
    ax2.grid(axis="y", linestyle="--", alpha=0.4)

    # Figure 3: Directed Supply Chain Flow Topology (NetworkX)
    ax3 = axes[2]
    G = nx.DiGraph()
    pos = {}
    node_colors = []
    for s in suppliers:
        G.add_node(s["id"], label=s["code"])
        pos[s["id"]] = (s["x"], -s["y"])
        node_colors.append("#0F766E")
    for f in facilities:
        is_open = (pulp.value(y[f["id"]]) or 0.0) > 0.5
        G.add_node(f["id"], label=f["code"])
        pos[f["id"]] = (f["x"], -f["y"])
        node_colors.append("#2563EB" if is_open else "#CBD5E1")
    for c in customers:
        G.add_node(c["id"], label=c["code"])
        pos[c["id"]] = (c["x"], -c["y"])
        node_colors.append("#334155")

    edge_widths = []
    for (u, v, _, _, _, _) in lanes:
        fl = pulp.value(x[(u, v)]) or 0.0
        if fl > 0:
            G.add_edge(u, v, weight=fl)
            edge_widths.append(max(1.0, min(4.0, fl / 600.0)))

    nx.draw_networkx_nodes(G, pos, ax=ax3, node_color=node_colors, node_size=360)
    nx.draw_networkx_labels(
        G, pos, ax=ax3, labels=nx.get_node_attributes(G, "label"), font_size=7, font_color="white"
    )
    if edge_widths:
        nx.draw_networkx_edges(
            G, pos, ax=ax3, width=edge_widths, edge_color="#0F766E", arrows=True, arrowsize=10
        )
    legend_handles = [
        Line2D([0], [0], marker="o", color="w", label="Supplier", markerfacecolor="#0F766E", markersize=7),
        Line2D([0], [0], marker="o", color="w", label="Open Facility", markerfacecolor="#2563EB", markersize=7),
        Line2D([0], [0], marker="o", color="w", label="Closed Facility", markerfacecolor="#CBD5E1", markersize=7),
        Line2D([0], [0], marker="o", color="w", label="Customer", markerfacecolor="#334155", markersize=7),
    ]
    ax3.legend(handles=legend_handles, fontsize=7.5, loc="lower left")
    ax3.set_title("Optimal Network Flow Topology", fontsize=11, fontweight="bold")
    ax3.set_xlabel("Supply Echelon (Supplier -> Customer)", fontsize=9.5)
    ax3.set_ylabel("Spatial Coordinate Y", fontsize=9.5)

    fig.tight_layout()
    plt.show()


if __name__ == "__main__":
    solve_supply_chain_network()
`;
}
