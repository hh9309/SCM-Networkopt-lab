import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SUPPLY_CHAIN_CASES } from '../../data/cases';
import { SupplyChainCase } from '../../types/supplyChain';

interface Module02Props {
  activeCaseId: string;
  onSelectCase: (caseItem: SupplyChainCase) => void;
}

const INDUSTRIES = ['全部行业', '汽车制造', '消费电子', '新零售快消', '医药冷链', '生鲜食品', '跨境电商'] as const;

export const Module02Cases: React.FC<Module02Props> = ({ activeCaseId, onSelectCase }) => {
  const [industryFilter, setIndustryFilter] = useState<string>('全部行业');

  const filtered =
    industryFilter === '全部行业'
      ? SUPPLY_CHAIN_CASES
      : SUPPLY_CHAIN_CASES.filter((c) => c.industry === industryFilter);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/90 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 mb-1">02 · 六大实战案例库</div>
            <h2 className="text-xl font-semibold text-slate-900">
              跨行业多级供应链网络实战实验案例
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              覆盖制造、电子、快消、医药、生鲜与跨境六大典型行业场景，一键加载完整五级拓扑、成本矩阵与服务约束
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => setIndustryFilter(ind)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  industryFilter === ind
                    ? 'bg-white text-slate-900 font-medium shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const isActive = item.id === activeCaseId;
          const totalDemand = item.nodes
            .filter((n) => n.tier === 'customer')
            .reduce((s, n) => s + n.demand, 0);

          return (
            <div
              key={item.id}
              className={`bg-white rounded-xl p-5 flex flex-col justify-between transition-colors border ${
                isActive
                  ? 'border-teal-700 ring-1 ring-teal-700/20'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Clean unboxed metadata line */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span>
                    {item.industry} · {item.nodes.length} 节点 · {item.edges.length} 链路
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    SL {(item.serviceLevelTarget * 100).toFixed(0)}%
                  </span>
                </div>

                <h3 className="text-base font-semibold text-slate-900 leading-snug">
                  {item.title}
                </h3>
                <div className="text-xs text-teal-700 font-medium mt-1">{item.subtitle}</div>

                <p className="text-xs text-slate-600 leading-relaxed mt-3">{item.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">总需求规模</span>
                    <span className="font-mono tabular-nums font-medium text-slate-800">
                      {totalDemand.toLocaleString()} {item.unitName}
                    </span>
                  </div>
                  <div className="text-slate-500 leading-relaxed">
                    <span className="text-slate-400">核心决策难题：</span>
                    {item.keyChallenge}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                    <Check className="w-3.5 h-3.5" /> 当前实验中案例
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">点击载入完整网络</span>
                )}

                <button
                  type="button"
                  onClick={() => onSelectCase(item)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <span>{isActive ? '重新初始化' : '载入实验室'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
