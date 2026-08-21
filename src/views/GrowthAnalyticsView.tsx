import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Zap, 
  Scale, 
  Layers, 
  ArrowUpRight, 
  ShieldCheck, 
  Percent, 
  Sparkles,
  PieChart,
  Activity
} from 'lucide-react';
import { GrowthMetrics, RankingStrategy, StrategySimulationResult } from '../types';
import { RANKING_STRATEGIES } from '../engine/strategies';
import { runSimulationForStrategy } from '../engine/simulation';

interface GrowthAnalyticsViewProps {
  currentMetrics: GrowthMetrics;
  activeStrategy: RankingStrategy;
  simulationResult: StrategySimulationResult;
  onSelectStrategy: (strat: RankingStrategy) => void;
}

export const GrowthAnalyticsView: React.FC<GrowthAnalyticsViewProps> = ({
  currentMetrics,
  activeStrategy,
  simulationResult,
  onSelectStrategy,
}) => {
  // Pre-calculate comparative results for top 3 strategies
  const balancedResult = runSimulationForStrategy(RANKING_STRATEGIES[0].id, RANKING_STRATEGIES[0].name, RANKING_STRATEGIES[0].weights);
  const relevanceResult = runSimulationForStrategy(RANKING_STRATEGIES[1].id, RANKING_STRATEGIES[1].name, RANKING_STRATEGIES[1].weights);
  const growthResult = runSimulationForStrategy(RANKING_STRATEGIES[2].id, RANKING_STRATEGIES[2].name, RANKING_STRATEGIES[2].weights);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <BarChart3 className="w-4 h-4" />
          <span>Commerce Growth Intelligence</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
          Growth & Discovery Analytics
        </h2>
        <p className="text-xs text-slate-400">
          Simulated multi-session performance across 1,000 interactions evaluating the trade-offs between conversion velocity, catalog reach, and trust.
        </p>
      </div>

      {/* Primary KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Acceptance Rate</div>
          <div className="text-2xl font-bold text-emerald-400">
            {currentMetrics.recommendationAcceptanceRate}%
          </div>
          <div className="text-[10px] text-slate-500">Buyer pick proxy</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">CTR Proxy</div>
          <div className="text-2xl font-bold text-cyan-400">
            {currentMetrics.clickThroughProxy}%
          </div>
          <div className="text-[10px] text-slate-500">Interaction rate</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Simulated AOV</div>
          <div className="text-2xl font-bold text-white">
            ₹{currentMetrics.averageOrderValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-500">Average basket value</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Catalog Reach</div>
          <div className="text-2xl font-bold text-indigo-300">
            {currentMetrics.catalogCoveragePercent}%
          </div>
          <div className="text-[10px] text-slate-500">Unique items surfaced</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="text-[11px] font-medium text-slate-400 uppercase">Gini Concentration</div>
          <div className="text-2xl font-bold text-amber-400">
            {currentMetrics.giniConcentrationIndex}
          </div>
          <div className="text-[10px] text-slate-500">0=Equal, 1=Concentrated</div>
        </div>
      </div>

      {/* Strategy Comparison Matrix */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Strategy Trade-off Benchmark Matrix
            </h3>
            <p className="text-xs text-slate-400">
              Comparing simulated outcomes across different business objectives
            </p>
          </div>
          <span className="text-[10px] bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
            1,000 Synthetic Sessions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">Ranking Strategy</th>
                <th className="p-3.5">Acceptance %</th>
                <th className="p-3.5">CTR Proxy</th>
                <th className="p-3.5">Catalog Reach %</th>
                <th className="p-3.5">Merchant Reach %</th>
                <th className="p-3.5">Gini Index</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {[balancedResult, relevanceResult, growthResult].map(res => {
                const isActive = activeStrategy.name.includes(res.strategyName.split(' ')[0]);
                return (
                  <tr key={res.strategyId} className={isActive ? 'bg-indigo-950/40' : 'hover:bg-slate-800/40'}>
                    <td className="p-3.5 font-semibold text-white flex items-center gap-2">
                      {isActive && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                      <span>{res.strategyName}</span>
                    </td>
                    <td className="p-3.5 font-mono text-emerald-400 font-bold">
                      {res.metrics.recommendationAcceptanceRate}%
                    </td>
                    <td className="p-3.5 font-mono text-cyan-400">
                      {res.metrics.clickThroughProxy}%
                    </td>
                    <td className="p-3.5 font-mono text-indigo-300">
                      {res.metrics.catalogCoveragePercent}%
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">
                      {res.metrics.merchantCoveragePercent}%
                    </td>
                    <td className="p-3.5 font-mono text-amber-300 font-bold">
                      {res.metrics.giniConcentrationIndex}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => {
                          const s = RANKING_STRATEGIES.find(x => x.id === res.strategyId);
                          if (s) onSelectStrategy(s);
                        }}
                        disabled={isActive}
                        className={`px-3 py-1 text-xs font-semibold rounded-lg ${
                          isActive
                            ? 'bg-indigo-600/30 text-indigo-300 cursor-default'
                            : 'bg-slate-800 hover:bg-slate-700 text-white'
                        }`}
                      >
                        {isActive ? 'Active' : 'Apply'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Growth ↔ Trust Frontier & Category Shares */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category Exposure Distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <PieChart className="w-4 h-4 text-cyan-400" />
              Category Impression Shares
            </h4>
            <span className="text-[10px] text-slate-400">Top Surfaces</span>
          </div>

          <div className="space-y-3">
            {simulationResult.topCategories.slice(0, 5).map(cat => (
              <div key={cat.category} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{cat.category}</span>
                  <span className="font-mono text-cyan-300 font-semibold">{cat.share}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 rounded-full"
                    style={{ width: `${cat.share * 2.5}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Score Distribution Histogram */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Recommendation Score Distribution
            </h4>
            <span className="text-[10px] text-slate-400">Score Range</span>
          </div>

          <div className="space-y-3">
            {simulationResult.scoreDistribution.map(bucket => (
              <div key={bucket.range} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Score {bucket.range}</span>
                  <span className="font-mono text-emerald-400 font-semibold">{bucket.count} sessions</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${(bucket.count / 1000) * 100 * 2}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
