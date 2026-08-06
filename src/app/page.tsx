'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { BreathingVisualizer } from '@/components/BreathingVisualizer';
import { TechniqueSelector } from '@/components/TechniqueSelector';
import { CustomRoutineForm } from '@/components/CustomRoutineForm';
import { StatsDashboard } from '@/components/StatsDashboard';
import { GuideSection } from '@/components/GuideSection';
import { AmbientMixer } from '@/components/AmbientMixer';
import { PWAInstaller } from '@/components/PWAInstaller';
import { BreathingTechnique, SessionRecord, UserStats, AmbientSoundType } from '@/types';
import { PRESET_TECHNIQUES } from '@/data/techniques';
import { ALL_BADGES } from '@/data/badges';
import { 
  getStoredSessions, 
  getStoredStats, 
  getAllTechniques, 
  saveCustomTechnique, 
  deleteCustomTechnique,
  getStoredPreferences,
  savePreferences,
  DEFAULT_STATS
} from '@/lib/storage';
import { Trophy, X, Sparkles, Wind } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'breathe' | 'techniques' | 'stats' | 'custom' | 'guide'>('breathe');
  const [techniques, setTechniques] = useState<BreathingTechnique[]>(PRESET_TECHNIQUES);
  const [selectedTechnique, setSelectedTechnique] = useState<BreathingTechnique>(PRESET_TECHNIQUES[0]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  
  // Audio & Preferences State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>('none');
  const [ambientVolume, setAmbientVolume] = useState(0.4);

  // Badge unlock banner state
  const [unlockedBadgeNotification, setUnlockedBadgeNotification] = useState<string | null>(null);

  // PWA install state
  const [canInstallPWA, setCanInstallPWA] = useState(false);

  // Load state on mount
  useEffect(() => {
    const loadStoredState = window.setTimeout(() => {
      setTechniques(getAllTechniques());
      setSessions(getStoredSessions());
      setStats(getStoredStats());

      const prefs = getStoredPreferences();
      setSoundEnabled(prefs.soundEnabled);
      setAmbientSound(prefs.ambientSound);
      setAmbientVolume(prefs.ambientVolume);
    }, 0);

    // Listen for PWA prompt
    const handleBeforeInstall = () => setCanInstallPWA(true);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.clearTimeout(loadStoredState);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  // Handle Session Completion
  const handleSessionComplete = (newSession: SessionRecord, newBadges: string[]) => {
    setSessions(getStoredSessions());
    const updatedStats = getStoredStats();
    setStats(updatedStats);

    if (newBadges.length > 0) {
      const badgeObj = ALL_BADGES.find(b => b.id === newBadges[0]);
      if (badgeObj) {
        setUnlockedBadgeNotification(badgeObj.name);
      }
    }
  };

  // Toggle Chime Sound
  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    savePreferences({ soundEnabled: nextVal });
  };

  // Save Custom Technique
  const handleSaveCustomTechnique = (newTechData: Omit<BreathingTechnique, 'id' | 'category' | 'isCustom'>) => {
    const created = saveCustomTechnique(newTechData);
    const updatedList = getAllTechniques();
    setTechniques(updatedList);
    setSelectedTechnique(created);
    setActiveTab('breathe');
  };

  // Delete Custom Technique
  const handleDeleteCustomTechnique = (id: string) => {
    deleteCustomTechnique(id);
    const updatedList = getAllTechniques();
    setTechniques(updatedList);
    if (selectedTechnique.id === id) {
      setSelectedTechnique(PRESET_TECHNIQUES[0]);
    }
  };

  // Ambient sound handler
  const handleAmbientChange = (sound: AmbientSoundType, vol: number) => {
    setAmbientSound(sound);
    setAmbientVolume(vol);
    savePreferences({ ambientSound: sound, ambientVolume: vol });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-teal-500 selection:text-white">
      <div>
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          canInstallPWA={canInstallPWA}
          onInstallPWA={() => {}}
          currentStreak={stats.currentStreak}
        />

        {/* New Achievement Badge Banner Notification */}
        {unlockedBadgeNotification && (
          <div className="max-w-7xl mx-auto px-4 mt-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-purple-900/90 to-indigo-900/90 border border-purple-500/50 text-white shadow-xl shadow-purple-500/20 animate-slideUp">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300">
                  <Trophy className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">Achievement Unlocked! 🎉</h4>
                  <p className="text-xs text-purple-200">You earned the badge: <strong>{unlockedBadgeNotification}</strong></p>
                </div>
              </div>
              <button
                onClick={() => setUnlockedBadgeNotification(null)}
                className="p-1.5 rounded-lg text-purple-300 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 lg:px-8 py-5">
          
          {/* TABS VIEW CONTROL */}
          {activeTab === 'breathe' && (
            <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
              <aside className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-3 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Wind className="h-4 w-4 text-teal-400" /> Routines</h3>
                  <button onClick={() => setActiveTab('techniques')} className="text-[11px] font-semibold text-teal-400 hover:underline">All</button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:block lg:space-y-2">
                  {techniques.map((tech) => (
                    <button key={tech.id} onClick={() => setSelectedTechnique(tech)} className={`min-w-0 rounded-xl border p-2.5 text-left transition lg:w-full lg:p-3 ${selectedTechnique.id === tech.id ? 'border-teal-500 bg-teal-950/35 shadow-md shadow-teal-500/10' : 'border-slate-800 bg-slate-950/35 hover:border-slate-700'}`}>
                      <span className="block truncate text-xs font-bold text-white lg:text-sm">{tech.name}</span>
                      <span className="mt-0.5 block truncate text-[10px] text-slate-400 lg:text-[11px]">{tech.subtitle}</span>
                      <span className="mt-1.5 block text-[10px] font-bold text-teal-300 lg:mt-2">{tech.inhaleTime}-{tech.holdInTime}-{tech.exhaleTime}-{tech.holdOutTime}</span>
                    </button>
                  ))}
                </div>
              </aside>

              <BreathingVisualizer
                key={selectedTechnique.id}
                technique={selectedTechnique}
                soundEnabled={soundEnabled}
                hapticsEnabled={true}
                onSessionComplete={handleSessionComplete}
                onSelectOtherRoutine={() => setActiveTab('techniques')}
              />
            </div>
          )}

          {activeTab === 'techniques' && (
            <TechniqueSelector
              techniques={techniques}
              selectedTechnique={selectedTechnique}
              onSelectTechnique={(tech) => {
                setSelectedTechnique(tech);
                setActiveTab('breathe');
              }}
              onOpenCustomBuilder={() => setActiveTab('custom')}
              onDeleteCustom={handleDeleteCustomTechnique}
            />
          )}

          {activeTab === 'custom' && (
            <CustomRoutineForm
              onSave={handleSaveCustomTechnique}
              onCancel={() => setActiveTab('breathe')}
            />
          )}

          {activeTab === 'stats' && (
            <StatsDashboard
              stats={stats}
              sessions={sessions}
            />
          )}

          {activeTab === 'guide' && (
            <GuideSection />
          )}

        </main>
      </div>

      <AmbientMixer
        currentSound={ambientSound}
        volume={ambientVolume}
        onSoundChange={handleAmbientChange}
      />
      <PWAInstaller />

      <footer className="w-full border-t border-slate-900 py-5 px-4 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>AuraBreath PWA &bull; Conscious Breathing Companion</span>
          </div>
          <span>Full PWA Offline Support &bull; Web Audio Synthesizer</span>
        </div>
      </footer>
    </div>
  );
}
