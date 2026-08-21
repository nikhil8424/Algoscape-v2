import React from 'react';
import { X, Check, ArrowRight, ShieldCheck, Scale } from 'lucide-react';
import { ScoredProduct, UserIntent } from '../types';
import { compareProducts } from '../engine/scoring';

interface CompareModalProps {
  productA: ScoredProduct | null;
  productB: ScoredProduct | null;
  intent: UserIntent;
  onClose: () => void;
  onSelectWhyRecommended: (p: ScoredProduct) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  productA,
  productB,
  intent,
  onClose,
  onSelectWhyRecommended,
}) => {
  if (!productA || !productB) return null;

  const report = compareProducts(productA, productB);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col my-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900/95 border-b border-slate-800 p-5 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
              <Scale className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Product Comparison & Ranking Rationale
              </h2>
              <p className="text-xs text-slate-400">
                Direct head-to-head signal attribution
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Products Top Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product A */}
            <div className="bg-slate-950/70 border border-indigo-700/50 rounded-2xl p-4 space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="text-xs bg-indigo-600 text-white font-semibold px-2 py-0.5 rounded-full">
                  Rank #{productA.rank}
                </span>
                <span className="text-xs font-bold text-indigo-300">
                  Score: {productA.finalScore}/100
                </span>
              </div>
              <div className="flex gap-3">
                <img
                  src={productA.product.imageUrl}
                  alt={productA.product.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-700 shrink-0"
                />
                <div>
                  <h3 className="font-semibold text-white text-sm line-clamp-1">{productA.product.name}</h3>
                  <p className="text-xs text-slate-400">{productA.product.merchantName}</p>
                  <p className="text-sm font-bold text-emerald-400 mt-1">
                    ₹{productA.product.price.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>

            {/* Product B */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="text-xs bg-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded-full border border-slate-700">
                  Rank #{productB.rank}
                </span>
                <span className="text-xs font-bold text-slate-300">
                  Score: {productB.finalScore}/100
                </span>
              </div>
              <div className="flex gap-3">
                <img
                  src={productB.product.imageUrl}
                  alt={productB.product.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-700 shrink-0"
                />
                <div>
                  <h3 className="font-semibold text-white text-sm line-clamp-1">{productB.product.name}</h3>
                  <p className="text-xs text-slate-400">{productB.product.merchantName}</p>
                  <p className="text-sm font-bold text-emerald-400 mt-1">
                    ₹{productB.product.price.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* AI Comparison Verdict */}
          <div className="bg-indigo-950/30 border border-indigo-800/40 rounded-2xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              Scoring Delta Analysis
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">
              {report.verdictSummary}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed italic border-t border-indigo-900/50 pt-2">
              {report.whyNotBExplanation}
            </p>
          </div>

          {/* Dimension by Dimension Breakdown */}
          <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-950/50">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Dimension</th>
                  <th className="p-3 font-semibold text-indigo-300">{productA.product.name.slice(0, 20)}...</th>
                  <th className="p-3 font-semibold text-slate-300">{productB.product.name.slice(0, 20)}...</th>
                  <th className="p-3">Comparison Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {report.attributeDeltas.map(row => (
                  <tr key={row.label} className="hover:bg-slate-900/40">
                    <td className="p-3 font-medium text-slate-300">{row.label}</td>
                    <td className="p-3 font-mono text-indigo-300 font-semibold">{row.scoreA}</td>
                    <td className="p-3 font-mono text-slate-400">{row.scoreB}</td>
                    <td className="p-3 font-mono">
                      {row.winner === 'A' && (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> +{row.delta} advantage
                        </span>
                      )}
                      {row.winner === 'B' && (
                        <span className="text-amber-400 font-semibold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> +{Math.abs(row.delta)} advantage
                        </span>
                      )}
                      {row.winner === 'TIE' && <span className="text-slate-500">Parity</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sticky bottom-0 bg-slate-900/95 border-t border-slate-800 p-4 flex items-center justify-end z-10">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
