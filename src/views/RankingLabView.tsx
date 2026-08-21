import React, { useState } from 'react';
import { 
  FlaskConical, 
  Sliders, 
  RotateCcw, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  Check, 
  AlertCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { RankingWeights, RankingStrategy, ScoredProduct, UserIntent } from '../types';
import { RANKING_STRATEGIES } from '../engine/strategies';
import { rankProducts } from '../engine/scoring';
import { CATALOG } from '../data/catalog';

interface RankingLabViewProps {
  weights: RankingWeights;
  onUpdateWeights: (weights: RankingWeights) => void;
  activeStrategy: RankingStrategy;
  onSelectStrategy: (strat: RankingStrategy) => void;
  currentIntent: UserIntent;
  onOpenWhyRecommended: (p: ScoredProduct) => void;
}

export const RankingLabView: React.FC<RankingLabViewProps> = ({
  weights,
  onUpdateWeights,
  activeStrategy,
  onSelectStrategy,
  currentIntent,
  onOpenWhyRecommended,
}) => {
  const [localWeights, setLocalWeights] = useState<RankingWeights>(weights);

  // Compute total sum of weights
  const totalWeight = (Object.values(localWeights) as number[]).reduce((a, b) => a + b, 0);

  const handleSliderChange = (key: keyof RankingWeights, value: number) => {
    const next = { ...localWeights, [key]: value };
    setLocalWeights(next);
    onUpdateWeights(next);
  };

  const handleApplyPreset = (strat: RankingStrategy) => {
    setLocalWeights(strat.weights);
    onSelectStrategy(strat);
  };

  const handleResetToBalanced = () => {
    handleApplyPreset(RANKING_STRATEGIES[0]);
  };

  // Real-time re-scored candidates with local weights
  const liveScoredCandidates = rankProducts(CATALOG, currentIntent, localWeights);

  const weightDefinitions: { key: keyof RankingWeights; label: string; desc: string; color: string }[] = [
    { key: 'intentMatch', label: 'Intent & Category Match', desc: 'Direct keyword, subcategory & goal overlap', color: 'from-indigo-500 to-indigo-600' },
    { key: 'semanticSimilarity', label: 'Semantic & Spec Fit', desc: 'Feature & priority attribute embeddings proxy', color: 'from-violet-500 to-violet-600' },
    { key: 'offerValue', label: 'Offer & Discount Value', desc: 'Discount percentage & active coupon incentives', color: 'from-orange-500 to-amber-600' },
    { key: 'priceFit', label: 'Price Fit & Budget Ceiling', desc: 'Distance to user budget threshold', color: 'from-emerald-500 to-teal-600' },
    { key: 'qualitySignal', label: 'Quality & Review Sentiment', desc: 'Rating score (★) and verified review depth', color: 'from-cyan-500 to-blue-600' },
    { key: 'popularity', label: 'Popularity & Sales Velocity', desc: 'Sales momentum & historic checkout volume', color: 'from-pink-500 to-rose-600' },
    { key: 'recency', label: 'Catalog Recency', desc: 'Fresh arrivals & new season inventory exposure', color: 'from-blue-500 to-indigo-600' },
    { key: 'merchantReliability', label: 'Merchant Reliability', desc: 'Fulfillment SLA, low return rate & trust badge', color: 'from-teal-500 to-emerald-600' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-400 uppercase tracking-wider">
            <FlaskConical className="w-4 h-4" />
            <span>Interactive Algorithmic Sandbox</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
            Ranking Lab
          </h2>
          <p className="text-xs text-slate-400">
            Dynamically adjust ranking weights to observe real-time reranking, candidate score shifts, and explainable feature attributions.
          </p>
        </div>

        <button
          onClick={handleResetToBalanced}
          className="self-start md:self-auto px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Balanced Default</span>
        </button>
      </div>

      {/* Preset Strategy Selector Pills */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Pre-configured Business Strategies
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {RANKING_STRATEGIES.map(strat => {
            const isSelected = activeStrategy.id === strat.id;
            return (
              <button
                key={strat.id}
                onClick={() => handleApplyPreset(strat)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                    : 'bg-slate-900/80 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className={isSelected ? 'text-indigo-300' : 'text-white'}>
                    {strat.name.split(' ')[0]}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">{strat.tagline}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Sliders & Live Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sliders Console */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              Weight Tuning Parameters
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Total Sum:</span>
              <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                totalWeight === 100
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                  : 'bg-amber-950 text-amber-300 border border-amber-800/60'
              }`}>
                {totalWeight}%
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {weightDefinitions.map(def => {
              const val = localWeights[def.key];
              return (
                <div key={def.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-200">{def.label}</span>
                      <span className="text-[11px] text-slate-500 block">{def.desc}</span>
                    </div>
                    <span className="font-mono font-bold text-indigo-300 text-sm min-w-[45px] text-right">
                      {val}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={val}
                    onChange={(e) => handleSliderChange(def.key, parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Top 5 Ranking Preview */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                Live Re-Ranked Top 5
              </h3>
              <p className="text-[11px] text-slate-400">Instant reactivity</p>
            </div>
            <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800/60">
              Live Updated
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {liveScoredCandidates.slice(0, 5).map((item, idx) => {
              const p = item.product;
              const isWinner = idx === 0;

              return (
                <div
                  key={p.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isWinner
                      ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md ring-1 ring-indigo-500/30'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isWinner ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}>
                        #{item.rank}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{p.name}</h4>
                        <div className="text-[10px] text-slate-400">
                          {p.merchantName} • ₹{p.price.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-extrabold text-indigo-300 font-mono">
                          {item.finalScore} <span className="text-[9px] text-slate-400">pts</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onOpenWhyRecommended(item)}
                        className="p-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg"
                        title="Why recommended?"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
