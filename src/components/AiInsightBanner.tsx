import React from 'react';
import { Sparkles, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { RankingStrategy, GrowthMetrics, ScoredProduct } from '../types';

interface AiInsightBannerProps {
  insightText: string;
  activeStrategy: RankingStrategy;
  topWinner: ScoredProduct | null;
  onExploreStrategy: () => void;
  isLoading: boolean;
}

export const AiInsightBanner: React.FC<AiInsightBannerProps> = ({
  insightText,
  activeStrategy,
  topWinner,
  onExploreStrategy,
  isLoading,
}) => {
  return (
    <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-950 border border-indigo-800/40 rounded-2xl p-4 shadow-lg shadow-indigo-950/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className={`w-4 h-4 text-indigo-400 ${isLoading ? 'animate-spin' : ''}`} />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              AI Growth & Explainability Intelligence
            </span>
            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
              Active: {activeStrategy.name}
            </span>
            {topWinner && (
              <span className="text-[10px] bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800/60">
                Top Pick: {topWinner.product.name.split(' ')[0]} ({topWinner.finalScore}/100)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {isLoading ? 'Synthesizing explainability & growth signals...' : insightText}
          </p>
        </div>
      </div>

      <button
        onClick={onExploreStrategy}
        className="shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white rounded-xl text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-all self-end md:self-center"
      >
        <span>Ranking Lab</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
