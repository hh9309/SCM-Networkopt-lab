import React from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { GlobalSlicers, NodeTier, RegionZone, TransportMode } from '../types/supplyChain';

export const TIER_LABELS: Record<NodeTier, string> = {
  supplier: '供应商',
  plant: '制造工厂',
  rdc: '区域中心',
  warehouse: '仓储节点',
  customer: '终端客户',
};

export const MODE_LABELS: Record<TransportMode, string> = {
  road: '公路干线',
  rail: '铁路班列',
  sea_air: '海运/空运',
};

export const ALL_TIERS: NodeTier[] = ['supplier', 'plant', 'rdc', 'warehouse', 'customer'];
export const ALL_REGIONS: RegionZone[] = ['华北', '华东', '华南', '华中', '西南', '跨境港'];
export const ALL_MODES: TransportMode[] = ['road', 'rail', 'sea_air'];

interface GlobalSlicerBarProps {
  slicers: GlobalSlicers;
  onChange: (next: GlobalSlicers) => void;
  availableRegions: RegionZone[];
  compact?: boolean;
}

export const GlobalSlicerBar: React.FC<GlobalSlicerBarProps> = ({
  slicers,
  onChange,
  availableRegions,
  compact = false,
}) => {
  const toggleTier = (tier: NodeTier) => {
    const exists = slicers.tiers.includes(tier);
    const next = exists ? slicers.tiers.filter((t) => t !== tier) : [...slicers.tiers, tier];
    onChange({ ...slicers, tiers: next.length === 0 ? ALL_TIERS : next });
  };

  const toggleRegion = (region: RegionZone) => {
    const exists = slicers.regions.includes(region);
    const next = exists ? slicers.regions.filter((r) => r !== region) : [...slicers.regions, region];
    onChange({ ...slicers, regions: next.length === 0 ? availableRegions : next });
  };

  const toggleMode = (mode: TransportMode) => {
    const exists = slicers.modes.includes(mode);
    const next = exists ? slicers.modes.filter((m) => m !== mode) : [...slicers.modes, mode];
    onChange({ ...slicers, modes: next.length === 0 ? ALL_MODES : next });
  };

  const isDefault =
    slicers.tiers.length === ALL_TIERS.length &&
    slicers.regions.length >= availableRegions.length &&
    slicers.modes.length === ALL_MODES.length &&
    slicers.statusFilter === 'all' &&
    slicers.searchQuery === '';

  const reset = () => {
    onChange({
      tiers: ALL_TIERS,
      regions: availableRegions,
      modes: ALL_MODES,
      statusFilter: 'all',
      searchQuery: '',
    });
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-3 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <Filter className="w-3.5 h-3.5 text-teal-700 shrink-0" />
          <span className="whitespace-nowrap">多维数据切片器</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-400 font-normal hidden sm:inline">
            点击维度标签即时过滤网络拓扑、成本构成与统计图表
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={slicers.searchQuery}
              onChange={(e) => onChange({ ...slicers, searchQuery: e.target.value })}
              placeholder="筛选节点编号或名称…"
              className="pl-8 pr-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 w-44 transition-colors"
            />
          </div>

          {!isDefault && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-teal-700 bg-slate-50 hover:bg-teal-50/60 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>重置切片</span>
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 border-t border-slate-100 text-xs">
          {/* Tier Slicer */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-400 whitespace-nowrap mr-0.5">层级:</span>
            {ALL_TIERS.map((tier) => {
              const active = slicers.tiers.includes(tier) && slicers.tiers.length < ALL_TIERS.length;
              const allSelected = slicers.tiers.length === ALL_TIERS.length;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    if (allSelected) {
                      onChange({ ...slicers, tiers: [tier] });
                    } else {
                      toggleTier(tier);
                    }
                  }}
                  className={`px-2 py-0.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-teal-700 text-white font-medium'
                      : allSelected
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      : 'bg-slate-50 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {TIER_LABELS[tier]}
                </button>
              );
            })}
          </div>

          {/* Region Slicer */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-400 whitespace-nowrap mr-0.5">区域:</span>
            {availableRegions.map((reg) => {
              const allSelected = slicers.regions.length >= availableRegions.length;
              const active = !allSelected && slicers.regions.includes(reg);
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => {
                    if (allSelected) {
                      onChange({ ...slicers, regions: [reg] });
                    } else {
                      toggleRegion(reg);
                    }
                  }}
                  className={`px-2 py-0.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-white font-medium'
                      : allSelected
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      : 'bg-slate-50 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {reg}
                </button>
              );
            })}
          </div>

          {/* Mode Slicer */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-400 whitespace-nowrap mr-0.5">运力:</span>
            {ALL_MODES.map((m) => {
              const allSelected = slicers.modes.length === ALL_MODES.length;
              const active = !allSelected && slicers.modes.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    if (allSelected) {
                      onChange({ ...slicers, modes: [m] });
                    } else {
                      toggleMode(m);
                    }
                  }}
                  className={`px-2 py-0.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-teal-700 text-white font-medium'
                      : allSelected
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      : 'bg-slate-50 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {MODE_LABELS[m]}
                </button>
              );
            })}
          </div>

          {/* Status Slicer */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            {(
              [
                ['all', '全部状态'],
                ['active', '启用中'],
                ['bottleneck', '高负荷'],
                ['disrupted', '中断'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onChange({ ...slicers, statusFilter: val })}
                className={`px-2 py-0.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  slicers.statusFilter === val
                    ? 'bg-white text-slate-900 font-medium shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
