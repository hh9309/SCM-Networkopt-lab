import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  Check,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  Send,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  AiDiagnosisResponse,
  NetworkEdge,
  NetworkNode,
  OptimizationResult,
  SimulationParams,
  SupplyChainCase,
} from '../../types/supplyChain';

interface Module10Props {
  activeCase: SupplyChainCase;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  result: OptimizationResult;
  params: SimulationParams;
}

type LlmModelOption = 'gemini-3-flash' | 'deepseek-v4-pro';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  modelLabel?: string;
  timestamp: string;
}

const MODEL_META: Record<
  LlmModelOption,
  { label: string; provider: string; apiModel: string; desc: string }
> = {
  'gemini-3-flash': {
    label: 'Gemini 3 Flash',
    provider: 'Google Gemini API',
    apiModel: 'gemini-3-flash-preview',
    desc: '高响应速度与结构化运筹推理能力，适合快速网络诊断与多轮对话',
  },
  'deepseek-v4-pro': {
    label: 'DeepSeek-V4-Pro',
    provider: 'DeepSeek API',
    apiModel: 'deepseek-chat',
    desc: '深度中文工程分析与成本建模推理，兼容 OpenAI 接口标准',
  },
};

const PRESET_PROMPTS = [
  '全面诊断当前供应链网络的容量瓶颈、成本结构失衡点及降本路径',
  '评估若主要区域配送中心停运时，网络冗余度与应急重路由风险',
  '分析当前服务水平下的多级库存资金占用，提出RDC合并与库存池化建议',
];

const CHAT_STARTERS = [
  '当前网络中哪一个节点扩容性价比最高？',
  '如何将干线运输成本再降低 5% 以上？',
  '如果某核心 RDC 突然断供，该如何应急重路由？',
];

const LLM_CONFIG_STORAGE = 'sc_lab_llm_config_v1';

export const Module10AiDiagnosis: React.FC<Module10Props> = ({
  activeCase,
  nodes,
  edges,
  result,
  params,
}) => {
  // Model Settings State (Gear Modal)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftModel, setDraftModel] = useState<LlmModelOption>('gemini-3-flash');
  const [draftApiKey, setDraftApiKey] = useState('');
  const [showKeyText, setShowKeyText] = useState(false);

  // Confirmed active configuration
  const [confirmedModel, setConfirmedModel] = useState<LlmModelOption>(() => {
    try {
      const saved = sessionStorage.getItem(LLM_CONFIG_STORAGE);
      if (saved) return JSON.parse(saved).model || 'gemini-3-flash';
    } catch {
      // ignore
    }
    return 'gemini-3-flash';
  });
  const [confirmedApiKey, setConfirmedApiKey] = useState<string>(() => {
    try {
      const saved = sessionStorage.getItem(LLM_CONFIG_STORAGE);
      if (saved) return JSON.parse(saved).apiKey || '';
    } catch {
      // ignore
    }
    return '';
  });
  const [configFeedback, setConfigFeedback] = useState<string | null>(null);

  // Diagnosis State
  const [question, setQuestion] = useState(PRESET_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<AiDiagnosisResponse | null>(null);

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  useEffect(() => {
    setDiagnosis(null);
    setError(null);
    setChatError(null);
  }, [activeCase.id]);

  const openSettings = () => {
    setDraftModel(confirmedModel);
    setDraftApiKey(confirmedApiKey);
    setConfigFeedback(null);
    setSettingsOpen(true);
  };

  const handleConfirmModel = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedKey = draftApiKey.trim();
    if (!cleanedKey) {
      setConfigFeedback('请输入有效的 API Key 后再确认大模型选择。');
      return;
    }
    setConfirmedModel(draftModel);
    setConfirmedApiKey(cleanedKey);
    try {
      sessionStorage.setItem(
        LLM_CONFIG_STORAGE,
        JSON.stringify({ model: draftModel, apiKey: cleanedKey })
      );
    } catch {
      // ignore
    }
    setError(null);
    setChatError(null);
    setSettingsOpen(false);
  };

  // Build concise live network context string for LLM calls
  const buildNetworkContext = () => {
    const openFac = nodes
      .filter((n) => n.isOpen && !n.disrupted && n.tier !== 'customer' && n.tier !== 'supplier')
      .map((n) => ({
        code: n.code,
        name: n.name,
        tier: n.tier,
        utilPct: Math.round((result.nodeUtilizations[n.id] || 0) * 100),
        fixedCostWan: n.fixedCost,
      }));
    const closedFac = nodes
      .filter((n) => !n.isOpen || n.disrupted)
      .map((n) => ({ code: n.code, name: n.name, disrupted: n.disrupted }));

    return `【当前供应链实验网络实时快照】
- 案例：${activeCase.title}（行业：${activeCase.industry}，计量单位：${activeCase.unitName}）
- 仿真参数：需求倍率 ${(params.demandMultiplier * 100).toFixed(0)}%，运价倍率 ${(
      params.transportCostMultiplier * 100
    ).toFixed(0)}%，目标服务水平 ${(params.serviceLevel * 100).toFixed(1)}%，求解方法 ${params.solverMethod}
- 成本结构（万元）：总成本 ${result.totalCost}（采购 ${result.procurementCost}、制造与操作 ${
      result.productionCost
    }、固定建设 ${result.fixedFacilityCost}、干线运输 ${result.transportCost}、库存持有 ${
      result.inventoryCost
    }）
- 绩效指标：订单满足率 ${result.fillRate}%（缺口 ${result.unmetDemand} ${
      activeCase.unitName
    }），平均履约周期 ${result.avgLeadTimeDays} 天，碳排放 ${result.totalCo2Tons} 吨 CO2
- 启用设施与负荷：${JSON.stringify(openFac)}
- 未启用或中断设施：${JSON.stringify(closedFac)}
- 中断运输弧数量：${edges.filter((e) => e.disrupted).length}
- 识别瓶颈：${JSON.stringify(result.bottlenecks)}`;
  };

  // Direct browser-side LLM invocation (supports static GitHub Pages deployment)
  const callBrowserLlm = async (
    systemInstruction: string,
    messages: { role: 'user' | 'assistant'; content: string }[],
    expectJson: boolean
  ): Promise<string> => {
    const apiKey = confirmedApiKey.trim();
    if (!apiKey) {
      throw new Error('尚未配置 API Key，请点击右上角小齿轮图标输入 API Key 并确认大模型选择。');
    }

    if (confirmedModel === 'gemini-3-flash') {
      const modelId = MODEL_META['gemini-3-flash'].apiModel;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const body: Record<string, unknown> = {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
      };
      if (expectJson) {
        body.generationConfig = { responseMimeType: 'application/json' };
      }

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error?.message || `Gemini API 调用失败 (${resp.status})`);
      }
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Gemini API 返回内容为空');
      return text;
    } else {
      // DeepSeek-V4-Pro via OpenAI-compatible browser endpoint
      const endpoint = 'https://api.deepseek.com/chat/completions';
      const body: Record<string, unknown> = {
        model: MODEL_META['deepseek-v4-pro'].apiModel,
        messages: [
          { role: 'system', content: systemInstruction },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      };
      if (expectJson) {
        body.response_format = { type: 'json_object' };
      }

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error?.message || `DeepSeek API 调用失败 (${resp.status})`);
      }
      const text = data?.choices?.[0]?.message?.content;
      if (!text) throw new Error('DeepSeek API 返回内容为空');
      return text;
    }
  };

  const runDiagnosis = async (customPrompt?: string) => {
    if (!confirmedApiKey.trim()) {
      setError('请先点击标题最右侧小齿轮图标，输入 API Key 并确认大模型选择后再执行智能诊断。');
      openSettings();
      return;
    }

    setLoading(true);
    setError(null);
    const activePrompt = customPrompt || question;

    try {
      const systemInstruction =
        '你是资深的供应链网络规划与运筹学首席顾问。必须严格输出合法 JSON 对象（不要包含 Markdown 代码块标记），全部使用简体中文专业术语，紧密结合传入数据。';
      const userPrompt = `${buildNetworkContext()}

【用户诊断任务】
${activePrompt}

请严格按以下 JSON 格式返回结果：
{
  "executiveSummary": "120-200字的执行摘要，包含具体数字",
  "bottleneckInsights": [
    { "target": "节点或通道名称", "severity": "高风险|中风险|低风险", "finding": "瓶颈原因", "action": "可执行整改措施" }
  ],
  "costOptimizationLevers": [
    { "lever": "降本抓手名称", "estimatedSavingPct": "如 4.5% - 6.8%", "rationale": "测算依据" }
  ],
  "strategicRecommendations": ["长期战略建议1", "长期战略建议2", "长期战略建议3"]
}`;

      const raw = await callBrowserLlm(
        systemInstruction,
        [{ role: 'user', content: userPrompt }],
        true
      );
      const cleaned = raw
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned) as AiDiagnosisResponse;
      setDiagnosis(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : '大模型诊断调用失败，请检查 API Key 或网络状态');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = async (presetText?: string) => {
    const content = (presetText ?? chatInput).trim();
    if (!content) return;

    if (!confirmedApiKey.trim()) {
      setChatError('必须先输入 API Key 并确认大模型选择，才能启动 AI 智能助手对话。');
      openSettings();
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString('zh-CN'),
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    if (!presetText) setChatInput('');
    setChatLoading(true);
    setChatError(null);

    try {
      const sysPrompt = `你是「供应链网络优化实验室」的 AI 智能助手。请基于用户当前实验网络的实时求解数据，以简洁、清晰、可落地的简体中文回答用户的运筹规划、选址、路径、库存及成本问题。

${buildNetworkContext()}${
        diagnosis
          ? `\n\n【最近一次智能诊断摘要】\n${diagnosis.executiveSummary}`
          : ''
      }`;

      const apiMessages = nextHistory.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const replyText = await callBrowserLlm(sysPrompt, apiMessages, false);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: replyText.trim(),
        modelLabel: MODEL_META[confirmedModel].label,
        timestamp: new Date().toLocaleTimeString('zh-CN'),
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : '对话请求失败，请检查 API Key 或网络');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Gear Configuration Button on Far Right */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">10 · AI网络诊断与智能决策</div>
            <h2 className="text-lg font-semibold text-slate-900">
              供应链结构智能诊断、瓶颈归因与优化决策建议
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              支持浏览器直连调用大模型（适配 GitHub 静态部署），输入 API Key 后即可生成深度诊断并与 AI 智能助手实时对话
            </p>
          </div>

          {/* Far-Right Model Settings Trigger (Gear Icon) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs text-slate-500 hidden sm:inline">
              {confirmedApiKey ? (
                <span className="text-teal-700 font-medium">
                  已就绪 · {MODEL_META[confirmedModel].label}
                </span>
              ) : (
                <span className="text-amber-600 font-medium">未配置 API Key</span>
              )}
            </span>
            <button
              type="button"
              onClick={openSettings}
              title="大模型与 API Key 设置"
              aria-label="设置大模型与 API Key"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                confirmedApiKey
                  ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-600 hover:text-teal-700'
                  : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Diagnosis Controls */}
        <div className="flex flex-wrap gap-2">
          {PRESET_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuestion(p);
                runDiagnosis(p);
              }}
              className="px-3 py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors text-left cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="输入您希望诊断的供应链决策问题…"
            className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-teal-600"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => runDiagnosis()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{loading ? '正在调用大模型…' : '生成智能诊断报告'}</span>
          </button>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-semibold">未能执行智能诊断</div>
              <div className="mt-0.5">{error}</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Split: Left Diagnosis Report + Right AI Assistant Dialogue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Structured Diagnosis Results */}
        <div className="xl:col-span-7 space-y-5">
          {diagnosis ? (
            <>
              <div className="bg-white border border-slate-200/90 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-slate-900">执行摘要与网络健康评价</h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    {MODEL_META[confirmedModel].label}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {diagnosis.executiveSummary}
                </p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">瓶颈节点与链路风险穿透</h3>
                <div className="divide-y divide-slate-100">
                  {diagnosis.bottleneckInsights.map((item, i) => (
                    <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">{item.target}</span>
                        <span
                          className={`font-medium ${
                            item.severity === '高风险'
                              ? 'text-red-600'
                              : item.severity === '中风险'
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {item.severity}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">{item.finding}</div>
                      <div className="text-xs text-teal-800 bg-teal-50/70 px-2.5 py-1.5 rounded-md">
                        建议措施：{item.action}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">成本结构优化与降本抓手</h3>
                <div className="divide-y divide-slate-100">
                  {diagnosis.costOptimizationLevers.map((lev, i) => (
                    <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">{lev.lever}</span>
                        <span className="font-mono font-semibold text-teal-700">
                          预期降本 {lev.estimatedSavingPct}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{lev.rationale}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-800 mb-2">长期战略规划建议</h4>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5 leading-relaxed">
                    {diagnosis.strategicRecommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center space-y-3">
              <BrainCircuit className="w-8 h-8 text-teal-700 mx-auto opacity-80" />
              <div className="text-sm font-medium text-slate-800">
                {confirmedApiKey
                  ? '已配置大模型，点击上方「生成智能诊断报告」即可开始分析'
                  : '请点击右上角小齿轮设置 API Key 与大模型'}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                支持手工输入 API Key 并选择 Gemini 3 Flash 或 DeepSeek-V4-Pro，结合当前实时求解的节点负荷与成本结构生成结构化诊断报告。
              </p>
            </div>
          )}
        </div>

        {/* Right 5 Cols: AI Smart Assistant Multi-turn Dialogue */}
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl flex flex-col h-[560px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-teal-700" />
              <h3 className="text-sm font-semibold text-slate-900">AI 智能助手对话</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                {MODEL_META[confirmedModel].label}
              </span>
              {chatMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setChatMessages([])}
                  title="清空对话"
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAFBFD]">
            {chatMessages.length === 0 ? (
              <div className="py-8 space-y-4">
                <div className="text-center text-xs text-slate-400">
                  已自动挂载当前网络拓扑、成本结构与瓶颈上下文，可直接提问：
                </div>
                <div className="space-y-2">
                  {CHAT_STARTERS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendChat(q)}
                      className="w-full text-left px-3.5 py-2.5 text-xs text-slate-700 bg-white border border-slate-200/80 hover:border-teal-600 rounded-lg transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-teal-700 text-white'
                        : 'bg-white border border-slate-200 text-slate-800'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 px-1 font-mono">
                    {msg.role === 'assistant' ? `${msg.modelLabel} · ` : ''}
                    {msg.timestamp}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 px-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700" />
                <span>{MODEL_META[confirmedModel].label} 正在思考回答…</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <div className="px-4 py-2 bg-red-50 border-t border-red-200 text-[11px] text-red-700">
              {chatError}
            </div>
          )}

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="p-3 border-t border-slate-100 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                confirmedApiKey
                  ? '输入供应链优化问题，与 AI 智能助手对话…'
                  : '请先点击右上角小齿轮输入 API Key…'
              }
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>发送</span>
            </button>
          </form>
        </div>
      </div>

      {/* Gear Settings Modal: 1. Input API Key, 2. Choose Gemini 3 Flash / DeepSeek-V4-Pro, 3. Confirm */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSettingsOpen(false)}
        >
          <form
            onSubmit={handleConfirmModel}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-md p-6 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-teal-700" />
                <h3 className="text-base font-semibold text-slate-900">大模型调用配置</h3>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                aria-label="关闭设置"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1: Manual API Key Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-800">
                1. 手工输入 API Key（必填）
              </label>
              <div className="relative">
                <input
                  type={showKeyText ? 'text' : 'password'}
                  value={draftApiKey}
                  onChange={(e) => setDraftApiKey(e.target.value)}
                  placeholder={
                    draftModel === 'gemini-3-flash'
                      ? '输入 Gemini API Key (如 AIza...)'
                      : '输入 DeepSeek API Key (如 sk-...)'
                  }
                  className="w-full pl-3 pr-9 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
                <button
                  type="button"
                  onClick={() => setShowKeyText((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="切换密钥可见性"
                >
                  {showKeyText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                安全提示：浏览器直连模式用于静态网页（如 GitHub Pages）调用，密钥仅暂存当前会话内存，切勿在公共终端保存或提交至仓库。
              </p>
            </div>

            {/* Step 2: Model Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-800">
                2. 选择大模型
              </label>
              <div className="space-y-2">
                {(['gemini-3-flash', 'deepseek-v4-pro'] as const).map((mKey) => {
                  const meta = MODEL_META[mKey];
                  const selected = draftModel === mKey;
                  return (
                    <button
                      key={mKey}
                      type="button"
                      onClick={() => setDraftModel(mKey)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-teal-50/60 border-teal-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">{meta.label}</span>
                        <span className="text-[11px] text-slate-500">{meta.provider}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">{meta.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {configFeedback && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {configFeedback}
              </div>
            )}

            {/* Step 3: Confirm Selection */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="px-3.5 py-2 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>3. 确认大模型选择</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
