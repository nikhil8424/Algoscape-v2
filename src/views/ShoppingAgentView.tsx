import React, { useState } from 'react';
import { 
  Bot, 
  Search, 
  Sparkles, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  Layers, 
  Clock, 
  ShieldCheck,
  ChevronRight,
  Sliders,
  DollarSign
} from 'lucide-react';
import { UserIntent, ScoredProduct, ViewTab } from '../types';

interface ShoppingAgentViewProps {
  currentIntent: UserIntent;
  onSearchQuery: (query: string) => void;
  topCandidates: ScoredProduct[];
  setCurrentTab: (tab: ViewTab) => void;
  onOpenWhyRecommended: (p: ScoredProduct) => void;
  isAiLoading: boolean;
}

export const ShoppingAgentView: React.FC<ShoppingAgentViewProps> = ({
  currentIntent,
  onSearchQuery,
  topCandidates,
  setCurrentTab,
  onOpenWhyRecommended,
  isAiLoading,
}) => {
  const [inputText, setInputText] = useState(currentIntent.rawQuery);

  const sampleQueries = [
    'Find affordable wireless headphones for travel under ₹5,000',
    'I need a laptop for programming and college work under ₹70,000',
    'Find running shoes for beginners with good cushioning',
    'Espresso coffee maker for home barista under ₹15,000',
    'Lightweight competitive gaming mouse under ₹5,000',
    'Study tablet with stylus pen under ₹30,000',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSearchQuery(inputText.trim());
    }
  };

  const handleSelectSample = (sample: string) => {
    setInputText(sample);
    onSearchQuery(sample);
  };

  const agentSteps = [
    { label: 'Intent Understanding', status: 'Completed', detail: `Category: ${currentIntent.category} | Purpose: ${currentIntent.purpose}` },
    { label: 'Constraint Extraction', status: 'Completed', detail: `Budget: ₹${currentIntent.budgetMax?.toLocaleString('en-IN') || 'Flexible'}` },
    { label: 'Product Retrieval', status: 'Completed', detail: `Filtered 100+ items to ${topCandidates.length} eligible candidates` },
    { label: 'Scoring & Ranking', status: 'Completed', detail: `Weighted multi-signal scoring model applied` },
    { label: 'Feature Attribution', status: 'Completed', detail: `Feature contribution breakdown synthesized` },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
          <Bot className="w-4 h-4" />
          <span>Agentic Commerce Discovery</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
          AI Shopping Agent
        </h2>
        <p className="text-xs text-slate-400">
          Enter any natural language shopping request. The agent extracts structured parameters and orchestrates deterministic candidate scoring.
        </p>
      </div>

      {/* Natural Language Query Box */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative flex items-center">
          <input
            id="shopping-agent-search-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="e.g. Find affordable wireless headphones for travel under ₹5,000..."
            className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-2xl py-3.5 pl-11 pr-32 text-sm text-white placeholder-slate-500 focus:outline-none shadow-xl transition-colors"
          />
          <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />

          <button
            id="shopping-agent-submit-btn"
            type="submit"
            disabled={isAiLoading}
            className="absolute right-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md transition-all"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
            <span>{isAiLoading ? 'Analyzing...' : 'Run Agent'}</span>
          </button>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs text-slate-400">
          <span className="shrink-0 text-slate-500 font-medium">Quick Scenarios:</span>
          {sampleQueries.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleSelectSample(q)}
              className="shrink-0 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 hover:text-white border border-slate-800 rounded-lg text-[11px] transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </form>

      {/* Agent Workflow Execution Visualizer */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Agent Execution Lifecycle
            </h3>
          </div>
          <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800/60 flex items-center gap-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Deterministic Pipeline Verified
          </span>
        </div>

        {/* Flow steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {agentSteps.map((step, index) => (
            <div
              key={step.label}
              className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 space-y-2 relative"
            >
              <div className="flex items-center justify-between text-[10px] font-semibold">
                <span className="text-indigo-400">Stage 0{index + 1}</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {step.status}
                </span>
              </div>
              <div className="text-xs font-bold text-white">{step.label}</div>
              <p className="text-[11px] text-slate-400 leading-tight">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Intent Understanding Output */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Structured Intent Breakdown */}
        <div className="md:col-span-1 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Extracted Intent Object
            </h4>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
              JSON Schema
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <span className="text-slate-400 text-[11px] block">Target Category:</span>
              <span className="font-semibold text-white">{currentIntent.category}</span>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block">Detected Purpose / Goal:</span>
              <span className="font-semibold text-indigo-300">{currentIntent.purpose}</span>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block">Maximum Budget:</span>
              <span className="font-bold text-emerald-400 text-sm">
                ₹{currentIntent.budgetMax?.toLocaleString('en-IN') || 'Flexible'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block mb-1">Priority Attributes:</span>
              <div className="flex flex-wrap gap-1.5">
                {currentIntent.priorities.map((p) => (
                  <span
                    key={p}
                    className="text-[11px] bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 px-2 py-0.5 rounded-md"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block mb-1">System Constraints:</span>
              <ul className="text-[11px] text-slate-300 space-y-1 list-disc list-inside">
                {currentIntent.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Top Retrieved Recommendations Preview */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Top Scored Product Candidates ({topCandidates.length})
            </h4>
            <button
              onClick={() => setCurrentTab('recommendations')}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
            >
              <span>View Full Recommendations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {topCandidates.slice(0, 3).map((item) => (
              <div
                key={item.product.id}
                className="bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
              >
                <div className="flex gap-3.5 items-center">
                  <div className="w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                    #{item.rank}
                  </div>
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-14 h-14 rounded-xl object-cover border border-slate-700 shrink-0"
                  />
                  <div>
                    <div className="text-[11px] text-slate-400">{item.product.merchantName}</div>
                    <h5 className="text-xs font-bold text-white line-clamp-1">{item.product.name}</h5>
                    <div className="flex items-center gap-2 text-xs mt-0.5">
                      <span className="font-bold text-emerald-400">
                        ₹{item.product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-slate-400">★ {item.product.rating}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-indigo-300">
                      {item.finalScore} / 100
                    </div>
                    <div className="text-[10px] text-emerald-400">{item.matchPercentage}% match</div>
                  </div>

                  <button
                    onClick={() => onOpenWhyRecommended(item)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-xl text-xs font-medium border border-slate-700 transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Why?</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
