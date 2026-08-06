'use client';

import React from 'react';
import Image from 'next/image';
import { Wind, Volume2, VolumeX, Smartphone, BarChart3, Sparkles, BookOpen, Layers } from 'lucide-react';

interface HeaderProps {
  activeTab: 'breathe' | 'techniques' | 'stats' | 'custom' | 'guide';
  setActiveTab: (tab: 'breathe' | 'techniques' | 'stats' | 'custom' | 'guide') => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
  currentStreak: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  soundEnabled,
  onToggleSound,
  canInstallPWA,
  onInstallPWA,
  currentStreak
}) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-slate-950/70 border-b border-slate-800/80 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand Logo & Title */}
        <div 
          onClick={() => setActiveTab('breathe')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative w-10 h-10 rounded-2xl overflow-hidden shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform duration-300 ring-2 ring-teal-500/40">
            <Image 
              src="/icons/icon.svg" 
              alt="AuraBreath Logo" 
              fill
              className="object-cover" 
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-300 via-cyan-200 to-indigo-300">
                AuraBreath
              </span>
              {/*<span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
                PWA
              </span>*/}
            </div>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">Mindful Breathing & Balance</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800/80 shadow-inner">
          <button
            onClick={() => setActiveTab('breathe')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
              activeTab === 'breathe'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Wind className="w-4 h-4" />
            <span>Breathe</span>
          </button>

          <button
            onClick={() => setActiveTab('techniques')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
              activeTab === 'techniques'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Routines</span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
              activeTab === 'custom'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Custom</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
              activeTab === 'stats'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Stats & Streaks</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
              activeTab === 'guide'
                ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Guide</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Streak indicator badge */}
          <div 
            onClick={() => setActiveTab('stats')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold cursor-pointer hover:bg-amber-500/20 transition"
            title="Current Mindfulness Streak"
          >
            <span className="animate-pulse text-base">🔥</span>
            <span>{currentStreak} {currentStreak === 1 ? 'day' : 'days'}</span>
          </div>

          {/* Sound Toggle Button */}
          <button
            onClick={onToggleSound}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition shadow-sm"
            title={soundEnabled ? "Disable sound chimes" : "Enable sound chimes"}
            aria-label="Toggle sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-teal-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* PWA Install Button */}
          {canInstallPWA && (
            <button
              onClick={onInstallPWA}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 hover:brightness-110 transition animate-pulse"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="flex md:hidden items-center justify-around mt-3 pt-2.5 border-t border-slate-800/60">
        <button
          onClick={() => setActiveTab('breathe')}
          className={`flex flex-col items-center gap-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'breathe' ? 'text-teal-400 font-semibold' : 'text-slate-400'
          }`}
        >
          <Wind className="w-5 h-5" />
          <span>Breathe</span>
        </button>
        <button
          onClick={() => setActiveTab('techniques')}
          className={`flex flex-col items-center gap-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'techniques' ? 'text-teal-400 font-semibold' : 'text-slate-400'
          }`}
        >
          <Layers className="w-5 h-5" />
          <span>Routines</span>
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`flex flex-col items-center gap-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'custom' ? 'text-teal-400 font-semibold' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span>Custom</span>
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex flex-col items-center gap-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'stats' ? 'text-teal-400 font-semibold' : 'text-slate-400'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span>Stats</span>
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex flex-col items-center gap-1 text-xs font-medium py-1 px-3 rounded-lg ${
            activeTab === 'guide' ? 'text-teal-400 font-semibold' : 'text-slate-400'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>Guide</span>
        </button>
      </div>
    </header>
  );
};
