'use client';

import React from 'react';
import Image from 'next/image';
import { Wind, Volume2, VolumeX, Smartphone, BarChart3, BookOpen, Layers, Heart } from 'lucide-react';

interface HeaderProps {
  activeTab: 'breathe' | 'techniques' | 'stats' | 'guide';
  setActiveTab: (tab: 'breathe' | 'techniques' | 'stats' | 'guide') => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
  currentStreak: number;
  onSelectKegel: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, soundEnabled, onToggleSound, canInstallPWA, onInstallPWA, currentStreak, onSelectKegel }) => {
  const tabs = [
    { id: 'breathe' as const, label: 'Breathe', icon: Wind },
    { id: 'techniques' as const, label: 'Routines', icon: Layers },
    { id: 'kegel' as const, label: 'Kegel', icon: Heart },
    { id: 'stats' as const, label: 'Stats & Streaks', icon: BarChart3 },
    { id: 'guide' as const, label: 'Guide', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/70 px-4 py-3.5 backdrop-blur-xl transition-all lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <button onClick={() => setActiveTab('breathe')} className="group flex items-center gap-3 text-left" aria-label="AuraBreath home">
          <span className="relative h-10 w-10 overflow-hidden rounded-2xl shadow-lg shadow-teal-500/20 ring-2 ring-teal-500/40 transition-transform duration-300 group-hover:scale-105">
            <Image src="/icons/icon.svg" alt="AuraBreath Logo" fill className="object-cover" />
          </span>
          <span>
            <span className="block bg-gradient-to-r from-teal-300 via-cyan-200 to-indigo-300 bg-clip-text text-xl font-bold tracking-tight text-transparent">AuraBreath</span>
            <span className="hidden text-xs font-medium text-slate-400 sm:block">Mindful Breathing & Balance</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 rounded-2xl border border-slate-800/80 bg-slate-900/80 p-1.5 shadow-inner md:flex" aria-label="Main navigation">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => (id === 'kegel' ? onSelectKegel() : setActiveTab(id))}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${id !== 'kegel' && activeTab === id ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}
            >
              <Icon className="h-4 w-4" /><span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button onClick={() => setActiveTab('stats')} className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400 transition hover:bg-amber-500/20" title="Current Mindfulness Streak">
            <span className="animate-pulse text-base">🔥</span><span>{currentStreak} {currentStreak === 1 ? 'day' : 'days'}</span>
          </button>
          <button onClick={onToggleSound} className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-slate-300 shadow-sm transition hover:bg-slate-800 hover:text-white" title={soundEnabled ? 'Disable sound chimes' : 'Enable sound chimes'} aria-label="Toggle sound">
            {soundEnabled ? <Volume2 className="h-4 w-4 text-teal-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
          </button>
          {canInstallPWA && <button onClick={onInstallPWA} className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"><Smartphone className="h-3.5 w-3.5" /><span>Install App</span></button>}
        </div>
      </div>

      <nav className="mt-3 flex max-w-full items-center gap-1 overflow-x-auto border-t border-slate-800/60 pt-2.5 pb-0.5 md:hidden" aria-label="Mobile navigation">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => (id === 'kegel' ? onSelectKegel() : setActiveTab(id))}
            className={`flex shrink-0 flex-col items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium ${id !== 'kegel' && activeTab === id ? 'font-semibold text-teal-400' : 'text-slate-400'}`}
          >
            <Icon className="h-5 w-5" /><span>{id === 'stats' ? 'Stats' : label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
};
