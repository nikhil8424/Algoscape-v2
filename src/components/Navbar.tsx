import React from 'react';
import { ViewTab, RankingStrategy, UserIntent } from '../types';
import { 
  Sparkles, 
  Layers, 
  ShieldCheck, 
  RotateCcw, 
  Play, 
  Cpu,
  TrendingUp,
  Flame,
  Info
} from 'lucide-react';

interface NavbarProps {
  currentTab: ViewTab;
  setCurrentTab: (tab: ViewTab) => void;
  activeStrategy: RankingStrategy;
  currentIntent: UserIntent;
  onTriggerDemo: () => void;
  onResetSimulation: () => void;
  isAiLoading: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  activeStrategy,
  currentIntent,
  onTriggerDemo,
  onResetSimulation,
  isAiLoading,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 px-4 lg:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand identity */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div 
            onClick={() => setCurrentTab('overview')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-400 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-indigo-200">
                  AlgoScape
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-wider bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 px-2 py-0.5 rounded-full">
                  Razorpay Track 1
                </span>
              </div>
              <p className="text-xs text-slate-400 font-normal hidden sm:block">
                Explainable AI for Agentic Discovery & Growth
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onTriggerDemo}
              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Demo
            </button>
          </div>
        </div>

        {/* Live Scenario Status & Strategy Indicator */}
        <div className="hidden lg:flex items-center gap-3 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">Scenario:</span>
            <span className="font-medium text-white max-w-[220px] truncate" title={currentIntent.rawQuery}>
              "{currentIntent.rawQuery}"
            </span>
          </div>
          <div className="h-3 w-px bg-slate-800" />
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Strategy:</span>
            <span className="font-medium text-cyan-300">
              {activeStrategy.name.split(' ')[0]}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <div className="hidden sm:flex items-center gap-1 text-[11px] bg-slate-800/80 border border-slate-700/60 text-slate-300 px-2.5 py-1 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Prototype Simulation</span>
          </div>

          <button
            id="demo-mode-header-btn"
            onClick={onTriggerDemo}
            className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm shadow-indigo-600/30 transition-all hover:scale-102"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin-slow" />
            <span>Demo Story</span>
          </button>

          <button
            id="reset-simulation-btn"
            onClick={onResetSimulation}
            title="Reset simulation and re-seed dataset"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
