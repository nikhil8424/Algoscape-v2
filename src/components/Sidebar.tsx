import React from 'react';
import { ViewTab } from '../types';
import { 
  Home, 
  Bot, 
  Sparkles, 
  HelpCircle, 
  BarChart3, 
  FlaskConical, 
  Scale, 
  Network, 
  Store, 
  Package, 
  Settings,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  currentTab: ViewTab;
  setCurrentTab: (tab: ViewTab) => void;
  candidateCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  candidateCount,
}) => {
  const navItems: { id: ViewTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string | number; color?: string }[] = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'shopping-agent', label: 'AI Shopping Agent', icon: Bot, badge: 'Active' },
    { id: 'recommendations', label: 'Recommendations', icon: Sparkles, badge: candidateCount },
    { id: 'why-recommended', label: 'Why Recommended?', icon: HelpCircle, color: 'text-amber-400' },
    { id: 'growth-analytics', label: 'Growth Analytics', icon: BarChart3 },
    { id: 'ranking-lab', label: 'Ranking Lab', icon: FlaskConical, badge: 'Interactive' },
    { id: 'fairness-trust', label: 'Fairness & Trust', icon: Scale },
    { id: 'commerce-graph', label: 'Commerce Graph', icon: Network, badge: '3D/2D' },
    { id: 'merchant-intelligence', label: 'Merchant Intelligence', icon: Store },
    { id: 'catalog-coverage', label: 'Catalog Coverage', icon: Package },
    { id: 'system-settings', label: 'System & Safety', icon: Settings },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900/95 border-r border-slate-800 flex flex-col shrink-0">
      {/* Navigation Links */}
      <div className="p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Intelligence Console
        </div>

        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-white' : item.color || 'text-slate-400'
                }`} />
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                    isActive
                      ? 'bg-indigo-700/80 text-indigo-100'
                      : 'bg-slate-800 text-slate-400 border border-slate-700/50'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-200" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer System Status */}
      <div className="mt-auto p-3 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400 space-y-2">
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-slate-500">ENGINE STATUS</span>
          <span className="text-emerald-400 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Deterministic + Gemini
          </span>
        </div>
        <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
          <p className="text-[10px] text-slate-400">Auditable Commerce Core</p>
          <p className="text-xs font-semibold text-white">v2.6 Hackathon Build</p>
        </div>
      </div>
    </aside>
  );
};
