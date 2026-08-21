import React, { useState } from 'react';
import { 
  Package, 
  Layers, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Tag, 
  Star, 
  Sparkles,
  PieChart,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { CATALOG } from '../data/catalog';
import { CATEGORIES } from '../data/categories';
import { ScoredProduct, UserIntent, RankingStrategy } from '../types';

interface CatalogCoverageViewProps {
  intent: UserIntent;
  strategy: RankingStrategy;
  onOpenWhyRecommended: (p: ScoredProduct) => void;
}

export const CatalogCoverageView: React.FC<CatalogCoverageViewProps> = ({
  intent,
  strategy,
  onOpenWhyRecommended,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredCatalog = CATALOG.filter(item => {
    const matchesCat = selectedCat === 'ALL' || item.category === selectedCat;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.brand.toLowerCase().includes(searchQuery.toLowerCase()) || item.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
          <Package className="w-4 h-4" />
          <span>Catalog Inventory & Long-Tail Reach</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
          Catalog Coverage & Inventory Explorer
        </h2>
        <p className="text-xs text-slate-400">
          Auditable inventory directory of 100+ deterministic commerce items across 10 categories, indexed for multi-signal recommendation scoring.
        </p>
      </div>

      {/* Category Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {CATEGORIES.map(cat => {
          const count = CATALOG.filter(p => p.category === cat.name).length;
          const isSelected = selectedCat === cat.name;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(isSelected ? 'ALL' : cat.name)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-cyan-950/40 border-cyan-500 text-white shadow-md'
                  : 'bg-slate-900/80 hover:bg-slate-800/80 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className="truncate">{cat.name}</span>
                <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded font-mono text-cyan-300">
                  {count}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Avg: ₹{cat.averagePrice.toLocaleString('en-IN')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3">
        <div className="w-full sm:w-80 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search catalog by name, spec, brand..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Showing {filteredCatalog.length} of {CATALOG.length} items</span>
          {selectedCat !== 'ALL' && (
            <button
              onClick={() => setSelectedCat('ALL')}
              className="text-cyan-400 hover:underline text-[11px]"
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Merchant</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Discount</th>
                <th className="p-3.5">Rating</th>
                <th className="p-3.5">Signals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredCatalog.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/40">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate max-w-[240px]">{p.name}</div>
                        <div className="text-[10px] text-slate-500">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-slate-300">{p.category}</td>
                  <td className="p-3.5 text-slate-400">{p.merchantName}</td>
                  <td className="p-3.5 font-bold text-emerald-400 font-mono">
                    ₹{p.price.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3.5 font-mono">
                    {p.discountPercentage > 0 ? (
                      <span className="text-amber-400 font-semibold">{p.discountPercentage}% OFF</span>
                    ) : (
                      <span className="text-slate-500">0%</span>
                    )}
                  </td>
                  <td className="p-3.5 text-slate-300">
                    ★ {p.rating} ({p.reviewCount})
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                        Rel: {p.merchantReliabilityScore}
                      </span>
                      <span className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                        Rec: {p.recencyScore}
                      </span>
                    </div>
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
