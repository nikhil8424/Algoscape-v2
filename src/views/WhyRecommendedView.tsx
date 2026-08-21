import React, { useState } from 'react';
import { 
  Sparkles, 
  Layers, 
  TrendingUp, 
  ShieldCheck, 
  HelpCircle, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Sliders,
  DollarSign,
  Award
} from 'lucide-react';
import { ScoredProduct, UserIntent, RankingStrategy } from '../types';
import { compareProducts } from '../engine/scoring';

interface WhyRecommendedViewProps {
  topProduct: ScoredProduct | null;
  candidates: ScoredProduct[];
  intent: UserIntent;
  strategy: RankingStrategy;
  onOpenWhyModal: (p: ScoredProduct) => void;
}

export const WhyRecommendedView: React.FC<WhyRecommendedViewProps> = ({
  topProduct,
  candidates,
  intent,
  strategy,
  onOpenWhyModal,
}) => {
  const otherCandidates = candidates.filter(c => c.product.id !== topProduct?.product.id);
  const [selectedAltId, setSelectedAltId] = useState<string>(otherCandidates[0]?.product.id || '');

  if (!topProduct) return null;

  const selectedAltProduct = otherCandidates.find(c => c.product.id === selectedAltId) || otherCandidates[0];
  const comparison = selectedAltProduct ? compareProducts(topProduct, selectedAltProduct) : null;
  const p = topProduct.product;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>Explainable AI Engine</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
          Why Recommended? (Rank #1 Attribution)
        </h2>
        <p className="text-xs text-slate-400">
          Transparent, deterministic mathematical and plain-language explanation for why <strong className="text-white">"{p.name}"</strong> achieved the highest recommendation score.
        </p>
      </div>

      {/* Top Product Showcase & Score Breakdown */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex gap-4 items-center">
            <img
              src={p.imageUrl}
              alt={p.name}
              className="w-20 h-20 rounded-2xl object-cover border border-slate-700 shrink-0"
            />
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800/60">
                Rank #1 Recommendation
              </span>
              <h3 className="text-lg font-bold text-white mt-1">{p.name}</h3>
              <p className="text-xs text-slate-400">
                {p.merchantName} • ₹{p.price.toLocaleString('en-IN')} • ★ {p.rating} ({p.reviewCount} reviews)
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-700/50 rounded-2xl p-4 text-center px-6 self-stretch md:self-auto flex items-center justify-around md:justify-center gap-6">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-medium">Final Score</div>
              <div className="text-3xl font-black text-indigo-300">
                {topProduct.finalScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
              </div>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-medium">Utility Fit</div>
              <div className="text-2xl font-bold text-emerald-400">
                {topProduct.matchPercentage}%
              </div>
            </div>
          </div>
        </div>

        {/* Plain Language Explanation */}
        <div className="bg-indigo-950/30 border border-indigo-800/40 rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 uppercase tracking-wider">
            <Zap className="w-4 h-4 text-amber-400" />
            Natural Language Justification
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            {topProduct.plainExplanation}
          </p>
        </div>

        {/* Feature Contribution Breakdown */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Mathematical Signal Contributions
            </h4>
            <span className="text-[11px] text-slate-400">
              Active Strategy Weights: <strong className="text-indigo-300">{strategy.name}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {topProduct.featureContributions.map(feat => (
              <div
                key={feat.featureKey}
                className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{feat.label}</span>
                  <span className="font-mono text-indigo-300 font-bold">
                    +{feat.weightedPoints.toFixed(1)} pts ({feat.weightPercent}%)
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                    style={{ width: `${feat.rawSignalScore}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Signal: {feat.rawSignalScore}/100</span>
                  <span className="truncate max-w-[200px] italic">{feat.explanationNote}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alternative Explanation Tool: "Why not Product B?" */}
      {comparison && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                <HelpCircle className="w-4 h-4" />
                <span>Comparative Rationale</span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight mt-0.5">
                Why wasn't another candidate ranked #1?
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Select candidate:</span>
              <select
                value={selectedAltId}
                onChange={(e) => setSelectedAltId(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-xs text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                {otherCandidates.map(c => (
                  <option key={c.product.id} value={c.product.id}>
                    Rank #{c.rank}: {c.product.name.slice(0, 30)}... ({c.finalScore} pts)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 leading-relaxed space-y-2">
            <p className="font-medium text-white">{comparison.verdictSummary}</p>
            <p className="text-slate-300 italic">{comparison.whyNotBExplanation}</p>
          </div>

          {/* Delta comparison table */}
          <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-950/50">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Signal Dimension</th>
                  <th className="p-3 font-semibold text-indigo-300">{topProduct.product.name.slice(0, 24)}... (Rank #1)</th>
                  <th className="p-3 font-semibold text-slate-400">{selectedAltProduct?.product.name.slice(0, 24)}... (Rank #{selectedAltProduct?.rank})</th>
                  <th className="p-3">Attribution Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {comparison.attributeDeltas.map(row => (
                  <tr key={row.label} className="hover:bg-slate-900/40">
                    <td className="p-3 font-medium text-slate-300">{row.label}</td>
                    <td className="p-3 font-mono text-indigo-300 font-semibold">{row.scoreA}</td>
                    <td className="p-3 font-mono text-slate-400">{row.scoreB}</td>
                    <td className="p-3 font-mono">
                      {row.delta > 0 ? (
                        <span className="text-emerald-400 font-semibold">+{row.delta} Advantage (Rank #1)</span>
                      ) : row.delta < 0 ? (
                        <span className="text-amber-400 font-semibold">{row.delta} Advantage (Alt)</span>
                      ) : (
                        <span className="text-slate-500">0 (Neutral)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
