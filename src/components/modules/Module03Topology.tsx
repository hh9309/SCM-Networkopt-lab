import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  GlobalSlicers,
  NetworkEdge,
  NetworkNode,
  NodeTier,
  OptimizationResult,
  RegionZone,
  TransportMode,
} from '../../types/supplyChain';
import { ALL_MODES, ALL_REGIONS, ALL_TIERS, MODE_LABELS, TIER_LABELS } from '../GlobalSlicerBar';
import { NetworkTopologyCanvas } from '../NetworkTopologyCanvas';

interface Module03Props {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  slicers: GlobalSlicers;
  unitName: string;
  onUpdateNode: (node: NetworkNode) => void;
  onAddNode: (node: NetworkNode) => void;
  onDeleteNode: (id: string) => void;
  onUpdateEdge: (edge: NetworkEdge) => void;
  onAddEdge: (edge: NetworkEdge) => void;
  onDeleteEdge: (id: string) => void;
  onMoveNode: (id: string, x: number, y: number) => void;
}

export const Module03Topology: React.FC<Module03Props> = ({
  nodes,
  edges,
  result,
  slicers,
  unitName,
  onUpdateNode,
  onAddNode,
  onDeleteNode,
  onUpdateEdge,
  onAddEdge,
  onDeleteEdge,
  onMoveNode,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(nodes[0]?.id || null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [showAddNode, setShowAddNode] = useState(false);
  const [showAddEdge, setShowAddEdge] = useState(false);

  // Add node form state
  const [newNodeName, setNewNodeName] = useState('');
  const [newNodeTier, setNewNodeTier] = useState<NodeTier>('warehouse');
  const [newNodeRegion, setNewNodeRegion] = useState<RegionZone>('华东');
  const [newNodeCap, setNewNodeCap] = useState(2500);
  const [newNodeFixed, setNewNodeFixed] = useState(80);

  // Add edge form state
  const [edgeSource, setEdgeSource] = useState(nodes[0]?.id || '');
  const [edgeTarget, setEdgeTarget] = useState(nodes[nodes.length - 1]?.id || '');
  const [edgeMode, setEdgeMode] = useState<TransportMode>('road');
  const [edgeDist, setEdgeDist] = useState(320);
  const [edgeCap, setEdgeCap] = useState(2000);

  useEffect(() => {
    if (selectedNodeId && !nodes.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(nodes[0]?.id || null);
    }
    if (selectedEdgeId && !edges.some((e) => e.id === selectedEdgeId)) {
      setSelectedEdgeId(null);
    }
    if (!nodes.some((n) => n.id === edgeSource)) {
      setEdgeSource(nodes[0]?.id || '');
    }
    if (!nodes.some((n) => n.id === edgeTarget)) {
      setEdgeTarget(nodes[nodes.length - 1]?.id || '');
    }
  }, [nodes, edges, selectedNodeId, selectedEdgeId, edgeSource, edgeTarget]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) || null;

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeName.trim()) return;
    const xByTier: Record<NodeTier, number> = {
      supplier: 95,
      plant: 300,
      rdc: 520,
      warehouse: 720,
      customer: 910,
    };
    const countSameTier = nodes.filter((n) => n.tier === newNodeTier).length + 1;
    const prefix = newNodeTier === 'rdc' ? 'RDC' : newNodeTier[0].toUpperCase();
    const created: NetworkNode = {
      id: `custom-n-${Date.now()}`,
      code: `${prefix}${countSameTier}`,
      name: newNodeName.trim(),
      tier: newNodeTier,
      region: newNodeRegion,
      x: xByTier[newNodeTier],
      y: Math.min(480, 90 + countSameTier * 70),
      capacity: newNodeTier === 'customer' ? 9999 : Number(newNodeCap),
      demand: newNodeTier === 'customer' ? Number(newNodeCap) : 0,
      supply: newNodeTier === 'supplier' ? Number(newNodeCap) : 0,
      fixedCost: newNodeTier === 'supplier' || newNodeTier === 'customer' ? 0 : Number(newNodeFixed),
      unitProcCost: newNodeTier === 'customer' ? 0 : 65,
      holdingRate: newNodeTier === 'customer' ? 0 : 12,
      leadTimeDays: 1,
      safetyStockDays: 3,
      isCandidate: newNodeTier === 'plant' || newNodeTier === 'rdc' || newNodeTier === 'warehouse',
      isOpen: true,
      disrupted: false,
    };
    onAddNode(created);
    setSelectedNodeId(created.id);
    setSelectedEdgeId(null);
    setNewNodeName('');
    setShowAddNode(false);
  };

  const handleCreateEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!edgeSource || !edgeTarget || edgeSource === edgeTarget) return;
    const created: NetworkEdge = {
      id: `custom-e-${Date.now()}`,
      source: edgeSource,
      target: edgeTarget,
      mode: edgeMode,
      distanceKm: Number(edgeDist),
      unitCostPerKm: edgeMode === 'rail' ? 0.16 : edgeMode === 'sea_air' ? 0.22 : 0.28,
      capacity: Number(edgeCap),
      transitDays: Number(Math.max(0.3, edgeDist / 650).toFixed(1)),
      disrupted: false,
      co2PerUnitKm: edgeMode === 'rail' ? 0.05 : 0.14,
    };
    onAddEdge(created);
    setSelectedEdgeId(created.id);
    setSelectedNodeId(null);
    setShowAddEdge(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-400">03 · 网络拓扑与结构设计</div>
          <h2 className="text-lg font-semibold text-slate-900">
            交互式节点编辑、连线建网与空间布局调整
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setShowAddNode((v) => !v);
              setShowAddEdge(false);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 新增网络节点
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddEdge((v) => !v);
              setShowAddNode(false);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> 新增物流连线
          </button>
        </div>
      </div>

      {/* Inline Quick Creation Panel */}
      {showAddNode && (
        <form
          onSubmit={handleCreateNode}
          className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-6 gap-3 items-end"
        >
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] text-slate-500 mb-1">节点名称</label>
            <input
              type="text"
              required
              value={newNodeName}
              onChange={(e) => setNewNodeName(e.target.value)}
              placeholder="如：合肥中转中心"
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">节点层级</label>
            <select
              value={newNodeTier}
              onChange={(e) => setNewNodeTier(e.target.value as NodeTier)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              {ALL_TIERS.map((t) => (
                <option key={t} value={t}>
                  {TIER_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">所属区域</label>
            <select
              value={newNodeRegion}
              onChange={(e) => setNewNodeRegion(e.target.value as RegionZone)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              {ALL_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              {newNodeTier === 'customer' ? '需求量' : '节点容量'}
            </label>
            <input
              type="number"
              min={100}
              value={newNodeCap}
              onChange={(e) => setNewNodeCap(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">固定成本(万元)</label>
            <input
              type="number"
              min={0}
              value={newNodeFixed}
              onChange={(e) => setNewNodeFixed(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              确认添加
            </button>
            <button
              type="button"
              onClick={() => setShowAddNode(false)}
              className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {showAddEdge && (
        <form
          onSubmit={handleCreateEdge}
          className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-6 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">起点节点</label>
            <select
              value={edgeSource}
              onChange={(e) => setEdgeSource(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.code} {n.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">终点节点</label>
            <select
              value={edgeTarget}
              onChange={(e) => setEdgeTarget(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.code} {n.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">运输方式</label>
            <select
              value={edgeMode}
              onChange={(e) => setEdgeMode(e.target.value as TransportMode)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              {ALL_MODES.map((m) => (
                <option key={m} value={m}>
                  {MODE_LABELS[m]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">运输距离(km)</label>
            <input
              type="number"
              min={10}
              value={edgeDist}
              onChange={(e) => setEdgeDist(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">通道运力上限</label>
            <input
              type="number"
              min={100}
              value={edgeCap}
              onChange={(e) => setEdgeCap(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              连接弧段
            </button>
            <button
              type="button"
              onClick={() => setShowAddEdge(false)}
              className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Topology Canvas + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8">
          <NetworkTopologyCanvas
            nodes={nodes}
            edges={edges}
            result={result}
            slicers={slicers}
            selectedNodeId={selectedNodeId}
            selectedEdgeId={selectedEdgeId}
            onSelectNode={setSelectedNodeId}
            onSelectEdge={setSelectedEdgeId}
            onMoveNode={onMoveNode}
            unitName={unitName}
            heightClass="h-[490px]"
          />
        </div>

        {/* Property Inspector */}
        <div className="xl:col-span-4 bg-white border border-slate-200/90 rounded-xl p-5">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="text-xs text-slate-400">
                    {selectedNode.code} · {TIER_LABELS[selectedNode.tier]} · {selectedNode.region}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                    {selectedNode.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteNode(selectedNode.id);
                    setSelectedNodeId(null);
                  }}
                  title="删除节点"
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">节点名称</label>
                  <input
                    type="text"
                    value={selectedNode.name}
                    onChange={(e) => onUpdateNode({ ...selectedNode, name: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">所属区域</label>
                  <select
                    value={selectedNode.region}
                    onChange={(e) =>
                      onUpdateNode({ ...selectedNode, region: e.target.value as RegionZone })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-800"
                  >
                    {ALL_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedNode.tier === 'customer' ? (
                  <div>
                    <label className="block text-slate-500 mb-1">客户需求量 ({unitName})</label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={selectedNode.demand}
                      onChange={(e) =>
                        onUpdateNode({ ...selectedNode, demand: Number(e.target.value) })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                ) : selectedNode.tier === 'supplier' ? (
                  <div>
                    <label className="block text-slate-500 mb-1">供应产能 ({unitName})</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selectedNode.supply}
                      onChange={(e) =>
                        onUpdateNode({
                          ...selectedNode,
                          supply: Number(e.target.value),
                          capacity: Number(e.target.value),
                        })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-500 mb-1">设施吞吐上限 ({unitName})</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={selectedNode.capacity}
                      onChange={(e) =>
                        onUpdateNode({ ...selectedNode, capacity: Number(e.target.value) })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 mb-1">固定建设成本 (万元)</label>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={selectedNode.fixedCost}
                    onChange={(e) =>
                      onUpdateNode({ ...selectedNode, fixedCost: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">单位采购/操作费 (元)</label>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={selectedNode.unitProcCost}
                    onChange={(e) =>
                      onUpdateNode({ ...selectedNode, unitProcCost: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">作业提前期 (天)</label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.5}
                    value={selectedNode.leadTimeDays}
                    onChange={(e) =>
                      onUpdateNode({ ...selectedNode, leadTimeDays: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600">启用状态</span>
                <button
                  type="button"
                  onClick={() => onUpdateNode({ ...selectedNode, isOpen: !selectedNode.isOpen })}
                  className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    selectedNode.isOpen
                      ? 'bg-teal-50 text-teal-800 border border-teal-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {selectedNode.isOpen ? '已启用 (点击关闭)' : '未启用 (点击开启)'}
                </button>
              </div>
            </div>
          ) : selectedEdge ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="text-xs text-slate-400">运输通道编辑</div>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                    {nodes.find((n) => n.id === selectedEdge.source)?.name} →{' '}
                    {nodes.find((n) => n.id === selectedEdge.target)?.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteEdge(selectedEdge.id);
                    setSelectedEdgeId(null);
                  }}
                  title="删除连线"
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">运输方式</label>
                  <select
                    value={selectedEdge.mode}
                    onChange={(e) =>
                      onUpdateEdge({ ...selectedEdge, mode: e.target.value as TransportMode })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                  >
                    {ALL_MODES.map((m) => (
                      <option key={m} value={m}>
                        {MODE_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">干线距离 (km)</label>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={selectedEdge.distanceKm}
                    onChange={(e) =>
                      onUpdateEdge({ ...selectedEdge, distanceKm: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">单位费率 (元/km)</label>
                  <input
                    type="number"
                    min={0.02}
                    step={0.02}
                    value={selectedEdge.unitCostPerKm}
                    onChange={(e) =>
                      onUpdateEdge({ ...selectedEdge, unitCostPerKm: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">运力上限 ({unitName})</label>
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={selectedEdge.capacity}
                    onChange={(e) =>
                      onUpdateEdge({ ...selectedEdge, capacity: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  当前优化流量:{' '}
                  <strong className="font-mono text-slate-900">
                    {result.edgeFlows[selectedEdge.id] || 0} {unitName}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateEdge({ ...selectedEdge, disrupted: !selectedEdge.disrupted })
                  }
                  className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    selectedEdge.disrupted
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {selectedEdge.disrupted ? '恢复通行' : '设为中断'}
                </button>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400">
              请在左侧拓扑画布中点击任意节点或物流弧线，即可实时修改容量、成本、距离与位置参数。
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
