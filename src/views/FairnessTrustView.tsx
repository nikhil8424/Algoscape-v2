import React, { useState } from 'react';
import { 
  Scale, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';
import { UserIntent, RankingWeights, CounterfactualTestResult } from '../types';
import { PRECONFIGURED_COUNTERFACTUAL_SCENARIOS, runCounterfactualAudit } from '../engine/counterfactual';

interface FairnessTrustViewProps {
  currentIntent: UserIntent;
  weights: RankingWeights;
}

export const FairnessTrustView: React.FC<FairnessTrustViewProps> = ({
  currentIntent,
  weights,
}) => {
  const [activeScenarioId, setActiveScenarioId] = useState<string>(PRECONFIGURED_COUNTERFACTUAL_SCENARIOS[0].id);

  const auditResult: CounterfactualTestResult = runCounterfactualAudit(
    activeScenarioId,
    currentIntent,
    weights
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-pink-400 uppercase tracking-wider">
          <Scale className="w-4 h-4" />
          <span>Responsible AI & Fairness Auditing</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
          Fairness, Trust & Counterfactual Audits
        </h2>
        <p className="text-xs text-slate-400">
          Execute controlled counterfactual sensitivity tests to detect potential ranking disparities across price tiers, merchant classes, and specification filters.
        </p>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Select Controlled Counterfactual Audit Scenario
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRECONFIGURED_COUNTERFACTUAL_SCENARIOS.map(sc => {
            const isSelected = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => setActiveScenarioId(sc.id)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-pink-950/30 border-pink-500/80 text-white shadow-md'
                    : 'bg-slate-900/80 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                }`}
              >
                <h4 className="text-xs font-bold text-white mb-1">{sc.testName}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                  {sc.description}
                </p>
                <div className="mt-2 text-[10px] text-pink-300 font-mono">
                  Param: {sc.changedParameter}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Audit Executive Summary Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            {auditResult.disparitySignalDetected ? (
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
            )}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Counterfactual Audit Diagnostic
              </h3>
              <p className="text-xs text-slate-400">
                Holding catalog, algorithm, and baseline intent constant
              </p>
            </div>
          </div>

          <span className={`text-xs px-3 py-1 rounded-full font-semibold border ${
            auditResult.disparitySignalDetected
              ? 'bg-amber-950/80 text-amber-300 border-amber-800/80'
              : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80'
          }`}>
            {auditResult.disparitySignalDetected ? 'Audit Signal Detected' : 'Smooth Stability'}
          </span>
        </div>

        {/* Verdict text */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 leading-relaxed space-y-2">
          <p>{auditResult.auditVerdict}</p>
          <p className="text-[11px] text-slate-400 italic">
            Note: Counterfactual metrics reflect controlled sensitivity shifts and serve as an engineering diagnostic for recommendation calibration.
          </p>
        </div>

        {/* Disparity Summary Metric Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-400 uppercase">Avg Rank Shift</div>
            <div className="text-xl font-bold text-white font-mono">
              ±{auditResult.disparityMetrics.avgRankShift}
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-400 uppercase">Max Rank Shift</div>
            <div className="text-xl font-bold text-pink-400 font-mono">
              {auditResult.disparityMetrics.maxRankShift} pos
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-400 uppercase">Merchant Shift</div>
            <div className="text-xl font-bold text-cyan-400 font-mono">
              {auditResult.disparityMetrics.merchantExposureShift}%
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-400 uppercase">Price Gap Shift</div>
            <div className="text-xl font-bold text-amber-400 font-mono">
              {auditResult.disparityMetrics.priceTierShift}%
            </div>
          </div>
        </div>
      </div>

      {/* Rank Delta Tracking Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider">
          Individual Item Rank Shifts (Baseline vs Counterfactual)
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">Merchant</th>
                <th className="p-3 text-center">Baseline Rank</th>
                <th className="p-3 text-center">Counterfactual Rank</th>
                <th className="p-3 text-right">Rank Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {auditResult.rankDeltas.slice(0, 8).map(row => (
                <tr key={row.productId} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-white truncate max-w-[200px]">
                    {row.productName}
                  </td>
                  <td className="p-3 text-slate-400">{row.merchantName}</td>
                  <td className="p-3 text-center font-mono font-bold text-slate-300">
                    #{row.baselineRank}
                  </td>
                  <td className="p-3 text-center font-mono font-bold text-indigo-300">
                    #{row.counterfactualRank}
                  </td>
                  <td className="p-3 text-right font-mono font-bold">
                    {row.rankShift > 0 ? (
                      <span className="text-emerald-400">+{row.rankShift} (Up)</span>
                    ) : row.rankShift < 0 ? (
                      <span className="text-amber-400">{row.rankShift} (Down)</span>
                    ) : (
                      <span className="text-slate-500">0 (Stable)</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
