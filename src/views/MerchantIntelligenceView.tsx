import React, { useState } from 'react';
import { 
  Store, 
  ShieldCheck, 
  Star, 
  Clock, 
  RotateCcw, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Search,
  Percent,
  Award
} from 'lucide-react';
import { MERCHANTS } from '../data/merchants';
import { CATALOG } from '../data/catalog';
import { StrategySimulationResult } from '../types';

interface MerchantIntelligenceViewProps {
  simulationResult: StrategySimulationResult;
}

export const MerchantIntelligenceView: React.FC<MerchantIntelligenceViewProps> = ({
  simulationResult,
}) => {
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const tiers = ['ALL', 'Enterprise', 'Mid-Market', 'D2C Challenger', 'Artisan', 'Emerging'];

  const filteredMerchants = MERCHANTS.filter(m => {
    const matchesTier = tierFilter === 'ALL' || m.tier === tierFilter;
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTier && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Store className="w-4 h-4" />
          <span>Ecosystem Discovery & Trust</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
          Merchant Intelligence & Fair Discovery
        </h2>
        <p className="text-xs text-slate-400">
          Auditable telemetry for all 12 partner merchants tracking reliability scores, settlement velocity, visibility share, and return friction.
        </p>
      </div>

      {/* Control Bar: Tier Filter & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          <span className="text-slate-500 font-medium mr-1 text-[11px]">Tier:</span>
          {tiers.map(t => (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors shrink-0 ${
                tierFilter === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search merchant or category..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Merchants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMerchants.map(m => {
          const productCount = CATALOG.filter(p => p.merchantId === m.id).length;
          const visibility = simulationResult.merchantVisibility.find(v => v.merchantId === m.id)?.impressionShare || 0;

          return (
            <div
              key={m.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 space-y-4 shadow-lg hover:shadow-xl transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-base">{m.name}</h3>
                    {m.badge && (
                      <span className="text-[10px] bg-indigo-950 text-indigo-300 font-semibold px-2 py-0.5 rounded-full border border-indigo-800/60">
                        {m.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{m.tier}</p>
                </div>

                <div className="text-right">
                  <div className="text-sm font-extrabold text-amber-400 flex items-center gap-1 justify-end">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    {m.rating}
                  </div>
                  <div className="text-[10px] text-slate-400">{m.location}</div>
                </div>
              </div>

              {/* Core Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Trust Score</span>
                  <span className="font-bold text-emerald-400 font-mono">{m.reliabilityScore} / 100</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Simulated Visibility</span>
                  <span className="font-bold text-indigo-300 font-mono">{visibility}% share</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Settlement SLA</span>
                  <span className="font-medium text-slate-300">{m.settlementSpeed}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Established</span>
                  <span className="font-medium text-slate-300">Est. {m.foundedYear}</span>
                </div>
              </div>

              {/* Supported Categories & Inventory Count */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800">
                <span className="truncate max-w-[180px]">{m.category}</span>
                <span className="font-medium text-white">{productCount} items listed</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
