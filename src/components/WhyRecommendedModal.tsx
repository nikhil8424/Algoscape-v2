import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight, 
  Layers, 
  Award,
  Zap,
  HelpCircle
} from 'lucide-react';
import { ScoredProduct, UserIntent, RankingStrategy, ComparisonReport } from '../types';
import { compareProducts } from '../engine/scoring';

interface WhyRecommendedModalProps {
  product: ScoredProduct | null;
  candidates: ScoredProduct[];
  intent: UserIntent;
  strategy: RankingStrategy;
  onClose: () => void;
  onSelectProductForTrace: (p: ScoredProduct) => void;
}

export const WhyRecommendedModal: React.FC<WhyRecommendedModalProps> = ({
  product,
  candidates,
  intent,
  strategy,
  onClose,
  onSelectProductForTrace,
}) => {
  if (!product) return null;

  // Selected alternative product for "Why not Product B?"
  const otherCandidates = candidates.filter(c => c.product.id !== product.product.id);
  const defaultAlt = otherCandidates[0] || null;
  const [selectedAltId, setSelectedAltId] = useState<string>(defaultAlt ? defaultAlt.product.id : '');

  const selectedAltProduct = otherCandidates.find(c => c.product.id === selectedAltId) || defaultAlt;
  const comparisonReport: ComparisonReport | null = selectedAltProduct 
    ? compareProducts(product, selectedAltProduct) 
    : null;

  const p = product.product;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div 
        id="why-recommended-modal-container"
        className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col my-auto"
      >
        {/* Modal Header */}
        <div className="sticky top-0 bg-slate-900/95 border-b border-slate-800 p-5 flex items-center justify-between z-10 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Why was this recommended?
                </h2>
                <span className="text-xs bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded-full border border-amber-500/30">
                  Rank #{product.rank}
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                  Interpretable Attribution
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Deterministic signal breakdown & decision rationale
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Top Product Snapshot & Overall Score */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
            <div className="md:col-span-2 flex gap-4">
              <img
                src={p.imageUrl}
                alt={p.name}
                className="w-20 h-20 rounded-xl object-cover border border-slate-700 shrink-0"
              />
              <div className="space-y-1">
                <div className="text-xs text-slate-400">{p.merchantName}</div>
                <h3 className="font-semibold text-white text-sm line-clamp-1">{p.name}</h3>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-emerald-400 text-sm">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                  {p.discountPercentage > 0 && (
                    <span className="text-xs bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded font-medium border border-emerald-800/60">
                      {p.discountPercentage}% OFF
                    </span>
                  )}
                  <span className="text-slate-400">
                    ★ {p.rating} ({p.reviewCount.toLocaleString()} reviews)
                  </span>
                </div>
              </div>
            </div>

            {/* Score Display Card */}
            <div className="bg-gradient-to-br from-indigo-950/80 to-slate-900 border border-indigo-700/40 rounded-xl p-3.5 flex items-center justify-around text-center">
              <div>
                <div className="text-[11px] text-slate-400 font-medium uppercase">Recommendation Score</div>
                <div className="text-3xl font-extrabold text-indigo-300">
                  {product.finalScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
                </div>
              </div>
              <div className="h-8 w-px bg-slate-800" />
              <div>
                <div className="text-[11px] text-slate-400 font-medium uppercase">Match Utility</div>
                <div className="text-2xl font-bold text-emerald-400">
                  {product.matchPercentage}%
                </div>
              </div>
            </div>
          </div>

          {/* Plain-Language Explanation */}
          <div className="bg-indigo-950/30 border border-indigo-800/40 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              Executive Recommendation Summary
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {product.plainExplanation}
            </p>
          </div>

          {/* Feature Contribution Waterfall / Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Mathematical Feature Contributions
              </h4>
              <span className="text-[11px] text-slate-400">
                Active Weights: <strong className="text-slate-200">{strategy.name}</strong>
              </span>
            </div>

            <div className="space-y-2 bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
              {product.featureContributions.map(feat => {
                return (
                  <div key={feat.featureKey} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-200">{feat.label}</span>
                        <span className="text-[10px] text-slate-400">
                          (Weight: {feat.weightPercent}%)
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-slate-400 font-mono">
                          Signal: {feat.rawSignalScore}/100
                        </span>
                        <span className="font-semibold text-indigo-300 font-mono min-w-[50px] text-right">
                          +{feat.weightedPoints.toFixed(1)} pts
                        </span>
                      </div>
                    </div>

                    {/* Visual Bar */}
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (feat.weightedPoints / (product.finalScore || 1)) * 100 * 2.5)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 italic">
                      {feat.explanationNote}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Positive Drivers vs Score Constraints */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase">
                <CheckCircle2 className="w-4 h-4" />
                Primary Positive Drivers
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Strong alignment with category & priorities ({intent.priorities.slice(0, 2).join(', ')})</li>
                <li>Priced at ₹{p.price.toLocaleString('en-IN')}, fully honoring the max budget of ₹{intent.budgetMax.toLocaleString('en-IN')}</li>
                <li>High merchant trust index ({p.merchantReliabilityScore}/100) and verified {p.rating}★ customer rating</li>
              </ul>
            </div>

            <div className="bg-amber-950/20 border border-amber-800/40 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase">
                <AlertCircle className="w-4 h-4" />
                Score Limitations / Trade-offs
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Catalog recency score is moderate ({p.recencyScore}/100) compared to newer gen releases</li>
                <li>Active discount of {p.discountPercentage}% is solid but lower than flash sale peaks</li>
                <li>Dimension constraints: {product.topNegativeFactor}</li>
              </ul>
            </div>
          </div>

          {/* Alternative Explanation: "Why wasn't Product B #1?" */}
          {comparisonReport && (
            <div className="border-t border-slate-800 pt-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-cyan-400" />
                    Alternative Explanation: Why wasn't another product #1?
                  </h4>
                  <p className="text-xs text-slate-400">
                    Transparent side-by-side discriminator analysis
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400">Compare with:</label>
                  <select
                    value={selectedAltId}
                    onChange={(e) => setSelectedAltId(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                  >
                    {otherCandidates.map(c => (
                      <option key={c.product.id} value={c.product.id}>
                        Rank #{c.rank}: {c.product.name.slice(0, 30)}... ({c.finalScore} pts)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Rationale text */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 leading-relaxed">
                {comparisonReport.whyNotBExplanation}
              </div>

              {/* Dimensional Comparison Table */}
              <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-950/50">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3">Ranking Dimension</th>
                      <th className="p-3 font-semibold text-indigo-300">
                        {product.product.name.split(' ').slice(0, 2).join(' ')} (#1)
                      </th>
                      <th className="p-3 font-semibold text-slate-300">
                        {selectedAltProduct?.product.name.split(' ').slice(0, 2).join(' ')} (#{selectedAltProduct?.rank})
                      </th>
                      <th className="p-3">Delta (Advantage)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {comparisonReport.attributeDeltas.map(row => (
                      <tr key={row.label} className="hover:bg-slate-900/40">
                        <td className="p-3 font-medium text-slate-300">{row.label}</td>
                        <td className="p-3 font-mono text-indigo-300 font-semibold">{row.scoreA}</td>
                        <td className="p-3 font-mono text-slate-400">{row.scoreB}</td>
                        <td className="p-3 font-mono">
                          {row.delta > 0 ? (
                            <span className="text-emerald-400 font-semibold">+{row.delta} (Rank #1 Winner)</span>
                          ) : row.delta < 0 ? (
                            <span className="text-amber-400 font-semibold">{row.delta} (Alt Advantage)</span>
                          ) : (
                            <span className="text-slate-500">0 (Tie)</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-900 font-bold border-t border-slate-700">
                      <td className="p-3 text-white">Final Weighted Score</td>
                      <td className="p-3 text-indigo-300 font-mono text-sm">{product.finalScore} / 100</td>
                      <td className="p-3 text-slate-400 font-mono text-sm">{selectedAltProduct?.finalScore} / 100</td>
                      <td className="p-3 text-emerald-400 font-mono text-sm">
                        +{comparisonReport.scoreDifference} pts
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-slate-900/95 border-t border-slate-800 p-4 flex items-center justify-between z-10">
          <button
            onClick={() => {
              onSelectProductForTrace(product);
              onClose();
            }}
            className="text-xs text-indigo-300 hover:text-indigo-200 flex items-center gap-1.5 font-medium"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Open in Interactive Trace Mode</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md transition-colors"
          >
            Done Inspecting
          </button>
        </div>
      </div>
    </div>
  );
};
