import React from 'react';
import { 
  Sparkles, 
  Bot, 
  BarChart3, 
  FlaskConical, 
  Scale, 
  Network, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Layers,
  Cpu,
  Store,
  PackageCheck,
  TrendingUp,
  Zap
} from 'lucide-react';
import { ViewTab, ScoredProduct, UserIntent, RankingStrategy, GrowthMetrics } from '../types';

interface OverviewViewProps {
  currentIntent: UserIntent;
  topRecommendation: ScoredProduct | null;
  activeStrategy: RankingStrategy;
  metrics: GrowthMetrics;
  setCurrentTab: (tab: ViewTab) => void;
  onOpenWhyRecommended: (p: ScoredProduct) => void;
  onTriggerDemo: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  currentIntent,
  topRecommendation,
  activeStrategy,
  metrics,
  setCurrentTab,
  onOpenWhyRecommended,
  onTriggerDemo,
}) => {
  const pipelineSteps = [
    { title: '1. Shopping Intent', desc: 'Natural language extraction & constraints', icon: Bot, color: 'text-indigo-400', tab: 'shopping-agent' as ViewTab },
    { title: '2. Product Retrieval', desc: 'Deterministic 100+ item catalog filtering', icon: PackageCheck, color: 'text-cyan-400', tab: 'recommendations' as ViewTab },
    { title: '3. Ranking Engine', desc: 'Interpretable multi-signal weighted scoring', icon: FlaskConical, color: 'text-violet-400', tab: 'ranking-lab' as ViewTab },
    { title: '4. Explainability AI', desc: 'Feature attribution & plain language "Why?"', icon: Sparkles, color: 'text-amber-400', tab: 'why-recommended' as ViewTab },
    { title: '5. Growth Optimization', desc: 'Simulated acceptance, CTR & AOV metrics', icon: BarChart3, color: 'text-emerald-400', tab: 'growth-analytics' as ViewTab },
    { title: '6. Fairness & Trust', desc: 'Counterfactual auditing & disparity signals', icon: Scale, color: 'text-pink-400', tab: 'fairness-trust' as ViewTab },
    { title: '7. Knowledge Graph', desc: 'Interactive 3D/2D node relationship canvas', icon: Network, color: 'text-blue-400', tab: 'commerce-graph' as ViewTab },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Product Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Razorpay AI Builder Internship 2026 — Track 1: AI Growth & Agentic Commerce</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            AlgoScape: Explainable AI for Agentic Product Discovery & Growth
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            A comprehensive commerce intelligence platform answering the core question: 
            <span className="font-semibold text-amber-300 italic"> “Why was this recommended?”</span> 
            Bridging autonomous agentic shopping, transparent scoring models, simulated growth metrics, and counterfactual fairness audits.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setCurrentTab('shopping-agent')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
            >
              <Bot className="w-4 h-4" />
              <span>Launch AI Shopping Agent</span>
            </button>

            <button
              onClick={onTriggerDemo}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Load 5-Minute Demo Story</span>
            </button>

            <button
              onClick={() => setCurrentTab('commerce-graph')}
              className="px-4 py-2.5 bg-slate-900/90 hover:bg-slate-800 text-indigo-300 text-xs font-medium rounded-xl border border-indigo-900/50 flex items-center gap-1.5"
            >
              <Network className="w-4 h-4" />
              <span>Explore 3D Graph</span>
            </button>
          </div>
        </div>

        {/* Decorative Grid Overlay */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
      </div>

      {/* Key Metric Highlights (Simulated Analytics) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Catalog Size</div>
          <div className="text-2xl font-bold text-white">100+</div>
          <div className="text-[10px] text-emerald-400 font-medium">10 Categories</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Merchant Network</div>
          <div className="text-2xl font-bold text-white">12</div>
          <div className="text-[10px] text-indigo-300 font-medium">Enterprise to Artisan</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Acceptance Proxy</div>
          <div className="text-2xl font-bold text-emerald-400">{metrics.recommendationAcceptanceRate}%</div>
          <div className="text-[10px] text-slate-400">Simulated 1k sessions</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">CTR Proxy</div>
          <div className="text-2xl font-bold text-cyan-400">{metrics.clickThroughProxy}%</div>
          <div className="text-[10px] text-slate-400">Interaction velocity</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Catalog Reach</div>
          <div className="text-2xl font-bold text-indigo-300">{metrics.catalogCoveragePercent}%</div>
          <div className="text-[10px] text-slate-400">Active discovery</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Diversity Index</div>
          <div className="text-2xl font-bold text-amber-300">{metrics.diversityIndex}</div>
          <div className="text-[10px] text-slate-400">Entropy balance</div>
        </div>
      </div>

      {/* Live Recommendation Highlight & Current Scenario */}
      {topRecommendation && (
        <div className="bg-slate-900/95 border border-indigo-900/60 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/60">
                Live Top Recommendation
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                Active Scenario: "{currentIntent.rawQuery}"
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Ranking Strategy:</span>
              <span className="text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-800/40 px-2.5 py-1 rounded-lg">
                {activeStrategy.name}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            <div className="md:col-span-3 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <img
                src={topRecommendation.product.imageUrl}
                alt={topRecommendation.product.name}
                className="w-24 h-24 rounded-2xl object-cover border border-slate-700 shrink-0"
              />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">{topRecommendation.product.merchantName}</span>
                  <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                    ★ {topRecommendation.product.rating}
                  </span>
                </div>
                <h4 className="text-base font-bold text-white">{topRecommendation.product.name}</h4>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {topRecommendation.plainExplanation}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-base font-extrabold text-emerald-400">
                    ₹{topRecommendation.product.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-400 line-through">
                    ₹{topRecommendation.product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs bg-emerald-950 text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-800/60">
                    {topRecommendation.product.discountPercentage}% OFF
                  </span>
                </div>
              </div>
            </div>

            {/* Score Pill & Action */}
            <div className="flex flex-col items-center sm:items-end justify-center gap-2 border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-6">
              <div className="text-center sm:text-right">
                <div className="text-3xl font-extrabold text-indigo-300">
                  {topRecommendation.finalScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
                </div>
                <div className="text-[11px] text-emerald-400 font-medium">
                  {topRecommendation.matchPercentage}% Match Utility
                </div>
              </div>

              <button
                id="overview-why-recommended-btn"
                onClick={() => onOpenWhyRecommended(topRecommendation)}
                className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Why Recommended?</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End-to-End System Pipeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Autonomous Agentic Pipeline
            </h3>
            <p className="text-xs text-slate-400">
              Interactive 7-stage verifiable commerce workflow
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pipelineSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                onClick={() => setCurrentTab(step.tab)}
                className="bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 cursor-pointer transition-all hover:scale-102 group space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-slate-800 group-hover:bg-slate-700 flex items-center justify-center transition-colors">
                    <Icon className={`w-4 h-4 ${step.color}`} />
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </div>
                <h4 className="text-xs font-bold text-white">{step.title}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
