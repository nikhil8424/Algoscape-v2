import React, { useState } from 'react';
import { X, ShieldCheck, Lock, CheckCircle2, CreditCard, ArrowRight, AlertTriangle } from 'lucide-react';
import { ScoredProduct } from '../types';

interface MockCheckoutModalProps {
  product: ScoredProduct | null;
  onClose: () => void;
}

export const MockCheckoutModal: React.FC<MockCheckoutModalProps> = ({
  product,
  onClose,
}) => {
  const [step, setStep] = useState<'review' | 'simulating' | 'success'>('review');

  if (!product) return null;
  const p = product.product;

  const handleSimulatePayment = () => {
    setStep('simulating');
    setTimeout(() => {
      setStep('success');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg shadow-2xl text-slate-100 p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">
                Mock Payment Gateway Sandbox
              </h3>
              <p className="text-[11px] text-slate-400">
                Safe Agentic Commerce Integration Layer
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Prototype Safety Notice */}
        <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Prototype Simulation Only:</span> No real financial transaction will occur. The AI agent never holds payment credentials or performs autonomous charges.
          </div>
        </div>

        {step === 'review' && (
          <div className="space-y-4">
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex gap-3">
              <img
                src={p.imageUrl}
                alt={p.name}
                className="w-16 h-16 rounded-xl object-cover border border-slate-700 shrink-0"
              />
              <div className="space-y-1">
                <div className="text-[11px] text-slate-400">{p.merchantName}</div>
                <div className="text-xs font-semibold text-white line-clamp-1">{p.name}</div>
                <div className="text-sm font-bold text-emerald-400">
                  ₹{p.price.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Subtotal:</span>
                <span>₹{p.price.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Merchant Fulfillment:</span>
                <span className="text-emerald-400">FREE Express</span>
              </div>
              <div className="flex justify-between py-1 font-bold text-sm text-white">
                <span>Total Simulation Order:</span>
                <span className="text-indigo-300">₹{p.price.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3 text-[11px] text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-slate-400" />
                Integration Architecture Pattern:
              </div>
              <p>
                Commerce Intelligence Layer → Payment Integration Interface → Approved Payment Gateway API.
              </p>
            </div>

            <button
              onClick={handleSimulatePayment}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 transition-all"
            >
              <CreditCard className="w-4 h-4" />
              <span>Simulate Verified Payment (₹{p.price.toLocaleString('en-IN')})</span>
            </button>
          </div>
        )}

        {step === 'simulating' && (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 border-3 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-300 font-medium">
              Simulating secure payment webhook & settlement callback...
            </p>
          </div>
        )}

        {step === 'success' && (
          <div className="py-4 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base">
                Simulated Order Authorized!
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Order ID: <span className="font-mono text-emerald-400">sim_ord_{Date.now().toString().slice(-6)}</span>
              </p>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 text-left space-y-1">
              <p className="text-[11px] text-slate-400">Attribution Logged to Simulation Engine:</p>
              <p className="text-white font-medium">
                Recommendation accepted for {p.name.split(' ')[0]} by {p.merchantName}.
              </p>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
            >
              Return to Catalog
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
