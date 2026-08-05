'use client';

import React, { useState } from 'react';
import { BreathingTechnique } from '@/types';
import { Play, Sparkles, Moon, Square, Activity, Heart, Zap, Sun, Clock, Trash2, Plus } from 'lucide-react';

interface TechniqueSelectorProps {
  techniques: BreathingTechnique[];
  selectedTechnique: BreathingTechnique;
  onSelectTechnique: (tech: BreathingTechnique) => void;
  onOpenCustomBuilder: () => void;
  onDeleteCustom?: (id: string) => void;
}

const renderIcon = (iconName: string, color: string) => {
  const props = { className: "w-5 h-5", style: { color } };
  switch (iconName) {
    case 'Moon': return <Moon {...props} />;
    case 'Square': return <Square {...props} />;
    case 'Activity': return <Activity {...props} />;
    case 'Heart': return <Heart {...props} />;
    case 'Zap': return <Zap {...props} />;
    case 'Sun': return <Sun {...props} />;
    default: return <Sparkles {...props} />;
  }
};

export const TechniqueSelector: React.FC<TechniqueSelectorProps> = ({
  techniques,
  selectedTechnique,
  onSelectTechnique,
  onOpenCustomBuilder,
  onDeleteCustom
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Routines' },
    { id: 'sleep', label: 'Sleep & Calm' },
    { id: 'focus', label: 'Focus & Stress' },
    { id: 'balance', label: 'Balance & HRV' },
    { id: 'energy', label: 'Energy Boost' },
    { id: 'custom', label: 'My Custom' }
  ];

  const filteredTechniques = filterCategory === 'all'
    ? techniques
    : techniques.filter(t => t.category === filterCategory || (filterCategory === 'custom' && t.isCustom));

  return (
    <div className="w-full space-y-6">
      {/* Category Tabs & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Breathing Routines</h2>
          <p className="text-sm text-slate-400 font-medium">Select a technique backed by respiratory science</p>
        </div>

        <button
          onClick={onOpenCustomBuilder}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-600 text-white text-xs font-bold shadow-lg shadow-teal-500/20 hover:brightness-110 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom Pattern</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filterCategory === cat.id
                ? 'bg-teal-500/20 border border-teal-500/50 text-teal-300 shadow-sm'
                : 'bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of Technique Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTechniques.map((tech) => {
          const isSelected = selectedTechnique.id === tech.id;
          const cycleTime = tech.inhaleTime + tech.holdInTime + tech.exhaleTime + tech.holdOutTime;

          return (
            <div
              key={tech.id}
              onClick={() => onSelectTechnique(tech)}
              className={`group relative flex flex-col justify-between p-6 rounded-3xl backdrop-blur-xl border transition-all duration-300 cursor-pointer overflow-hidden ${
                isSelected
                  ? 'bg-slate-900/90 border-teal-500 shadow-xl shadow-teal-500/10 scale-[1.02]'
                  : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/70'
              }`}
            >
              {/* Card Accent Glow Line */}
              <div 
                className="absolute top-0 left-0 right-0 h-1.5 opacity-80"
                style={{ background: tech.color }}
              />

              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
                      {renderIcon(tech.iconName, tech.color)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition">
                        {tech.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-400">{tech.subtitle}</p>
                    </div>
                  </div>

                  {tech.isCustom && onDeleteCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustom(tech.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      title="Delete Custom Technique"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                  {tech.description}
                </p>

                {/* Timing Badge Sequence */}
                <div className="flex items-center gap-1.5 mb-4 text-[11px] font-bold">
                  <span className="px-2 py-1 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                    Inhale {tech.inhaleTime}s
                  </span>
                  {tech.holdInTime > 0 && (
                    <span className="px-2 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      Hold {tech.holdInTime}s
                    </span>
                  )}
                  <span className="px-2 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    Exhale {tech.exhaleTime}s
                  </span>
                  {tech.holdOutTime > 0 && (
                    <span className="px-2 py-1 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/20">
                      Pause {tech.holdOutTime}s
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Footer Action */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 text-xs">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{cycleTime}s per breath</span>
                </div>

                <div 
                  className={`flex items-center gap-1 font-bold text-xs px-3 py-1.5 rounded-xl transition ${
                    isSelected
                      ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                      : 'text-teal-400 group-hover:translate-x-0.5'
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isSelected ? 'Selected' : 'Practice'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
