'use client';

import React, { useState } from 'react';
import { BreathingTechnique } from '@/types';
import { Sparkles, Clock, Layers, Save, X } from 'lucide-react';

interface CustomRoutineFormProps {
  onSave: (tech: Omit<BreathingTechnique, 'id' | 'category' | 'isCustom'>) => void;
  onCancel: () => void;
}

export const CustomRoutineForm: React.FC<CustomRoutineFormProps> = ({ onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('Personal Breathing Sequence');
  const [description, setDescription] = useState('Custom breathing pattern designed for tailored rhythm.');
  const [inhaleTime, setInhaleTime] = useState<number>(4);
  const [holdInTime, setHoldInTime] = useState<number>(4);
  const [exhaleTime, setExhaleTime] = useState<number>(4);
  const [holdOutTime, setHoldOutTime] = useState<number>(0);
  const [recommendedCycles, setRecommendedCycles] = useState<number>(8);
  const [color, setColor] = useState('#2dd4bf');

  const colorOptions = [
    { label: 'Teal', value: '#2dd4bf' },
    { label: 'Violet', value: '#a855f7' },
    { label: 'Cyan', value: '#06b6d4' },
    { label: 'Emerald', value: '#10b981' },
    { label: 'Amber', value: '#f59e0b' },
    { label: 'Rose', value: '#f43f5e' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      inhaleTime: Number(inhaleTime),
      holdInTime: Number(holdInTime),
      exhaleTime: Number(exhaleTime),
      holdOutTime: Number(holdOutTime),
      recommendedCycles: Number(recommendedCycles),
      benefits: ['Customized respiratory pacing', 'Tailored relaxation response'],
      color,
      accentGradient: `linear-gradient(135deg, ${color} 0%, #0f172a 100%)`,
      iconName: 'Sparkles'
    });
  };

  const totalCycleSeconds = inhaleTime + holdInTime + exhaleTime + holdOutTime;

  return (
    <div className="w-full max-w-2xl mx-auto p-6 lg:p-8 bg-slate-900/90 border border-slate-800 rounded-3xl backdrop-blur-2xl shadow-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Design Custom Breathing Pattern</h2>
            <p className="text-xs text-slate-400">Specify precise timing ratios for your tailored session</p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name & Subtitle Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase block mb-1.5">Technique Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Deep Energy Boost"
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 transition"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase block mb-1.5">Subtitle / Purpose</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Afternoon Focus"
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 transition"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-semibold text-slate-300 uppercase block mb-1.5">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief explanation of benefits or intent..."
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 transition resize-none"
          />
        </div>

        {/* Phase Timing Sliders */}
        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-teal-400 flex items-center gap-1">
              <Clock className="w-4 h-4" /> Phase Timings (Seconds)
            </span>
            <span className="text-xs text-slate-400">Total Cycle: <strong className="text-white">{totalCycleSeconds}s</strong></span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">Inhale: <strong className="text-teal-300">{inhaleTime}s</strong></label>
              <input
                type="range"
                min="1"
                max="15"
                value={inhaleTime}
                onChange={(e) => setInhaleTime(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">Hold In: <strong className="text-indigo-300">{holdInTime}s</strong></label>
              <input
                type="range"
                min="0"
                max="20"
                value={holdInTime}
                onChange={(e) => setHoldInTime(Number(e.target.value))}
                className="w-full accent-indigo-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">Exhale: <strong className="text-cyan-300">{exhaleTime}s</strong></label>
              <input
                type="range"
                min="1"
                max="20"
                value={exhaleTime}
                onChange={(e) => setExhaleTime(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">Pause Out: <strong className="text-purple-300">{holdOutTime}s</strong></label>
              <input
                type="range"
                min="0"
                max="15"
                value={holdOutTime}
                onChange={(e) => setHoldOutTime(Number(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Target Cycles & Color Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase block mb-1.5">Recommended Cycles</label>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-400" />
              <input
                type="number"
                min="1"
                max="30"
                value={recommendedCycles}
                onChange={(e) => setRecommendedCycles(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase block mb-1.5">Theme Color</label>
            <div className="flex items-center gap-2 pt-1">
              {colorOptions.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-7 h-7 rounded-full transition transform ${
                    color === c.value ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ background: c.value }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-xl text-slate-400 hover:text-white font-semibold text-sm transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-teal-500/20 hover:brightness-110 transition"
          >
            <Save className="w-4 h-4" />
            <span>Save Custom Technique</span>
          </button>
        </div>
      </form>
    </div>
  );
};
