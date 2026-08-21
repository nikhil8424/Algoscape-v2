import React, { useState } from 'react';
import { 
  Sparkles, 
  Scale, 
  ShoppingCart, 
  Filter, 
  ArrowUpDown, 
  Check, 
  HelpCircle, 
  Tag, 
  Star,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { ScoredProduct, UserIntent, RankingStrategy } from '../types';

interface RecommendationsViewProps {
  candidates: ScoredProduct[];
  intent: UserIntent;
  activeStrategy: RankingStrategy;
  onOpenWhyRecommended: (p: ScoredProduct) => void;
  onOpenCompare: (pA: ScoredProduct, pB: ScoredProduct) => void;
  onOpenCheckout: (p: ScoredProduct) => void;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  candidates,
  intent,
  activeStrategy,
  onOpenWhyRecommended,
  onOpenCompare,
  onOpenCheckout,
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedMerchant, setSelectedMerchant] = useState('ALL');
  const [compareSelection, setCompareSelection] = useState<ScoredProduct[]>([]);

  // Unique merchants in candidates
  const merchants = ['ALL', ...Array.from(new Set(candidates.map(c => c.product.merchantName)))];

  const filteredCandidates = candidates.filter(item => {
    const matchesText = 
      item.product.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      item.product.brand.toLowerCase().includes(filterQuery.toLowerCase()) ||
      item.product.features.some(f => f.toLowerCase().includes(filterQuery.toLowerCase()));

    const matchesMerchant = selectedMerchant === 'ALL' || item.product.merchantName === selectedMerchant;
    return matchesText && matchesMerchant;
  });

  const handleToggleCompare = (p: ScoredProduct) => {
    if (compareSelection.some(c => c.product.id === p.product.id)) {
      setCompareSelection(compareSelection.filter(c => c.product.id !== p.product.id));
    } else {
      if (compareSelection.length >= 2) {
        setCompareSelection([compareSelection[1], p]);
      } else {
        setCompareSelection([...compareSelection, p]);
      }
    }
  };

  const handleLaunchCompare = () => {
    if (compareSelection.length === 2) {
      onOpenCompare(compareSelection[0], compareSelection[1]);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header with Active Strategy Context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Ranked Product Discovery</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
            Recommendations ({filteredCandidates.length} matches)
          </h2>
          <p className="text-xs text-slate-400">
            Ranked according to: <strong className="text-cyan-300">{activeStrategy.name}</strong> for intent <span className="text-white italic">"{intent.rawQuery}"</span>
          </p>
        </div>

        {/* Floating Compare Action Bar if 2 items selected */}
        {compareSelection.length > 0 && (
          <div className="bg-slate-900 border border-indigo-700/60 rounded-2xl px-4 py-2 flex items-center gap-3 shadow-lg">
            <span className="text-xs text-slate-300">
              Selected for comparison ({compareSelection.length}/2)
            </span>
            {compareSelection.length === 2 ? (
              <button
                onClick={handleLaunchCompare}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Launch Compare</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 italic">Select 1 more item</span>
            )}
            <button
              onClick={() => setCompareSelection([])}
              className="text-[11px] text-slate-400 hover:text-white"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
        <div className="w-full sm:w-72 relative">
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter by feature, keyword..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-400">Merchant:</span>
          <select
            value={selectedMerchant}
            onChange={(e) => setSelectedMerchant(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs text-white rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            {merchants.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCandidates.map((item) => {
          const p = item.product;
          const isSelectedForCompare = compareSelection.some(c => c.product.id === p.id);
          const isTopPick = item.rank === 1;

          return (
            <div
              key={p.id}
              className={`bg-slate-900/90 rounded-3xl border transition-all duration-300 hover:shadow-xl flex flex-col justify-between overflow-hidden relative ${
                isTopPick 
                  ? 'border-indigo-500/80 ring-1 ring-indigo-500/40 shadow-indigo-950/40' 
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Top Rank Badge */}
              <div className="p-4 pb-0 flex items-center justify-between z-10">
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                    isTopPick
                      ? 'bg-gradient-to-r from-amber-500 to-indigo-600 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    Rank #{item.rank}
                  </span>
                  {isTopPick && (
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded border border-amber-500/30">
                      Top Match
                    </span>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-base font-extrabold text-indigo-300 font-mono">
                    {item.finalScore} <span className="text-[10px] text-slate-400">/ 100</span>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-medium">
                    {item.matchPercentage}% Utility
                  </div>
                </div>
              </div>

              {/* Product Image & Info */}
              <div className="p-4 space-y-3">
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {p.discountPercentage > 0 && (
                    <span className="absolute top-2 left-2 text-[10px] bg-emerald-900/90 text-emerald-200 font-bold px-2 py-0.5 rounded-md backdrop-blur-sm border border-emerald-700">
                      {p.discountPercentage}% OFF
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{p.merchantName}</span>
                    <span className="flex items-center gap-1 text-amber-400 font-medium">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {p.rating} ({p.reviewCount})
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm line-clamp-1" title={p.name}>
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                {/* Features Tags */}
                <div className="flex flex-wrap gap-1">
                  {p.features.slice(0, 2).map((feat, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-slate-950 text-slate-300 px-2 py-0.5 rounded-md border border-slate-800"
                    >
                      {feat}
                    </span>
                  ))}
                </div>

                {/* Price Display */}
                <div className="flex items-baseline gap-2 pt-1 border-t border-slate-800/80">
                  <span className="text-lg font-extrabold text-emerald-400">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                  {p.originalPrice > p.price && (
                    <span className="text-xs text-slate-500 line-through">
                      ₹{p.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 pt-0 space-y-2 border-t border-slate-800/60 mt-auto">
                <div className="grid grid-cols-2 gap-2 pt-3">
                  <button
                    onClick={() => onOpenWhyRecommended(item)}
                    className="py-2 px-3 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1 shadow-sm transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Why?</span>
                  </button>

                  <button
                    onClick={() => handleToggleCompare(item)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl flex items-center justify-center gap-1 border transition-all ${
                      isSelectedForCompare
                        ? 'bg-indigo-700 text-white border-indigo-500'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{isSelectedForCompare ? 'Selected' : 'Compare'}</span>
                  </button>
                </div>

                <button
                  onClick={() => onOpenCheckout(item)}
                  className="w-full py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[11px] font-medium rounded-xl border border-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ShoppingCart className="w-3 h-3 text-emerald-400" />
                  <span>Simulate Order Checkout</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
