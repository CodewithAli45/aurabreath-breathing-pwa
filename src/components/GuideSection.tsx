'use client';

import React from 'react';
import { BookOpen, ShieldCheck, HeartPulse, Brain, Zap, Moon } from 'lucide-react';

export const GuideSection: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Intro Header */}
      <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl space-y-3 text-center">
        <div className="inline-flex p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-1">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight">The Science of Breathwork</h2>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Conscious breathing is the fastest manual bridge between your conscious mind and autonomic nervous system.
          By regulating inhale/exhale ratios, you can instantly dial down stress, raise focus, or prepare for restorative sleep.
        </p>
      </div>

      {/* Grid of Key Scientific Concepts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Vagus Nerve */}
        <div className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl space-y-3">
          <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 w-fit">
            <HeartPulse className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Vagus Nerve & Parasympathetic Activation</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Exhalations that are longer than inhalations trigger the vagus nerve to release acetylcholine. This acts as a natural brake on your heart rate and signals your brain that you are safe.
          </p>
        </div>

        {/* HRV */}
        <div className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl space-y-3">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 w-fit">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Heart Rate Variability (HRV)</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Coherent breathing at 5.5 to 6 breaths per minute maximizes heart rate variability—a crucial biomarker for emotional resilience, longevity, and stress recovery.
          </p>
        </div>

        {/* Box Breathing */}
        <div className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl space-y-3">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 w-fit">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Navy SEAL Box Breathing (4-4-4-4)</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Equal ratios of Inhale, Hold, Exhale, and Hold create immediate mental stillness and remove decision fatigue during high-stress scenarios.
          </p>
        </div>

        {/* 4-7-8 Sleep */}
        <div className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl space-y-3">
          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 w-fit">
            <Moon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">4-7-8 Natural Tranquilizer</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Holding for 7 seconds allows oxygen to saturate your bloodstream, while the 8-second exhale empties stale air and quiets a hyperactive evening mind.
          </p>
        </div>
      </div>
    </div>
  );
};
