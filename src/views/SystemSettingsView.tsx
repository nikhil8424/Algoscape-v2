import React from 'react';
import { 
  Settings, 
  ShieldCheck, 
  RotateCcw, 
  Lock, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  CreditCard,
  FileCode,
  Sparkles
} from 'lucide-react';

interface SystemSettingsViewProps {
  onResetSimulation: () => void;
  onTriggerDemo: () => void;
}

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({
  onResetSimulation,
  onTriggerDemo,
}) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <Settings className="w-4 h-4" />
          <span>System Specifications & Safety</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight mt-0.5">
          System Settings & Responsible AI Governance
        </h2>
        <p className="text-xs text-slate-400">
          Platform architecture, safe agentic payment integration boundaries, and deterministic simulation controls.
        </p>
      </div>

      {/* Simulation Controls Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-indigo-400" />
            Deterministic Simulation Controls
          </h3>
          <span className="text-[10px] bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
            Pseudo-Random Seed #42
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          The synthetic simulation engine processes 1,000 synthetic multi-session interactions across 10 category intent templates using a deterministic Linear Congruential Generator (LCG) to ensure auditable, reproducible scoring and growth metrics.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={onResetSimulation}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulation State</span>
          </button>

          <button
            onClick={onTriggerDemo}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Re-run Guided Demo Story</span>
          </button>
        </div>
      </div>

      {/* Mock Payment Gateway & Safety Architecture */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Agentic Commerce Payment Abstraction Layer
            </h3>
          </div>
          <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3 h-3" />
            Non-Custodial Sandbox
          </span>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-3">
          <div className="font-bold text-white flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-indigo-400" />
            Architectural Guardrail Principles:
          </div>
          <ul className="space-y-2 list-disc list-inside text-slate-300">
            <li>
              <strong>Non-Custodial Agent Boundaries:</strong> The AI Agent performs intent extraction, recommendation scoring, and decision justification only. It never accesses, stores, or transmits credit card numbers, UPI PINs, or raw payment credentials.
            </li>
            <li>
              <strong>Explicit Human-in-the-Loop Confirmation:</strong> Autonomous checkout requires explicit user trigger before opening the payment interface.
            </li>
            <li>
              <strong>Clean Interface Abstraction:</strong> The commerce intelligence engine produces structured order payloads (Product ID, Merchant ID, Approved Price, Attribution Metadata) and hands off to an approved payment gateway API.
            </li>
          </ul>
        </div>
      </div>

      {/* Tech Stack & Build Specifications */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          Technical Stack & System Artifacts
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase">Frontend</span>
            <span className="font-bold text-white">React 18 + Vite</span>
            <span className="text-[11px] text-slate-400 block">Tailwind CSS + Lucide</span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase">Server & Backend</span>
            <span className="font-bold text-white">Express + Node ESM/CJS</span>
            <span className="text-[11px] text-slate-400 block">Single-port (3000) Bundle</span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase">Python Engine</span>
            <span className="font-bold text-amber-400">Python 3.10 Engine</span>
            <span className="text-[11px] text-slate-400 block">/python_engine CLI & Tests</span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase">AI Model & Parser</span>
            <span className="font-bold text-indigo-300">Autonomous Parser</span>
            <span className="text-[11px] text-emerald-400 block font-medium">Zero API Key Required</span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase">Persistence & Graph</span>
            <span className="font-bold text-emerald-400">Deterministic Engine</span>
            <span className="text-[11px] text-slate-400 block">HTML5 Canvas 2D/3D</span>
          </div>
        </div>
      </div>
    </div>
  );
};
