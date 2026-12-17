'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Header } from '@/components/Header';
import { BreathingVisualizer } from '@/components/BreathingVisualizer';
import { KegelExercise } from '@/components/KegelExercise';
import { MovementRoutine } from '@/components/MovementRoutine';
import { TechniqueSelector } from '@/components/TechniqueSelector';
import { StatsDashboard } from '@/components/StatsDashboard';
import { GuideSection } from '@/components/GuideSection';
import { AmbientMixer } from '@/components/AmbientMixer';
import { PWAInstaller } from '@/components/PWAInstaller';
import { BreathingTechnique, SessionRecord, UserStats, AmbientSoundType } from '@/types';
import { PRESET_TECHNIQUES } from '@/data/techniques';
import { MOVEMENT_ROUTINES } from '@/data/movementRoutines';
import { ALL_BADGES } from '@/data/badges';
import { 
  getStoredSessions, 
  getStoredStats, 
  getStoredPreferences,
  savePreferences,
  DEFAULT_STATS
} from '@/lib/storage';
import { Trophy, X, Sparkles, Wind, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'breathe' | 'techniques' | 'stats' | 'guide'>('breathe');
  const [selectedTechnique, setSelectedTechnique] = useState<BreathingTechnique>(PRESET_TECHNIQUES[0]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  
  // Audio & Preferences State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>('none');
  const [ambientVolume, setAmbientVolume] = useState(0.4);

  // Badge unlock banner state
  const [unlockedBadgeNotification, setUnlockedBadgeNotification] = useState<string | null>(null);

  // Routines carousel state
  const routinesTrackRef = useRef<HTMLDivElement>(null);
  const [activeRoutinePage, setActiveRoutinePage] = useState(0);
  const visibleRoutines = 2;
  const routinePageCount = Math.ceil(PRESET_TECHNIQUES.length / visibleRoutines);

  // PWA install state
  const [canInstallPWA, setCanInstallPWA] = useState(false);

  // Load state on mount
  useEffect(() => {
    const loadStoredState = window.setTimeout(() => {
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

  const handleSelectKegel = () => {
    const kegel = PRESET_TECHNIQUES.find((tech) => tech.id === 'kegel-pelvic-floor');
    if (kegel) {
      setSelectedTechnique(kegel);
      setActiveTab('breathe');
    }
  };

  const scrollToRoutinePage = (page: number) => {
    const track = routinesTrackRef.current;
    if (!track) return;
    const pageWidth = track.clientWidth / visibleRoutines;
    const clampedPage = Math.max(0, Math.min(routinePageCount - 1, page));
    setActiveRoutinePage(clampedPage);
    track.scrollTo({ left: clampedPage * pageWidth * visibleRoutines, behavior: 'smooth' });
  };

  const handleRoutinesScroll = () => {
    const track = routinesTrackRef.current;
    if (!track) return;
    const pageWidth = track.clientWidth / visibleRoutines;
    setActiveRoutinePage(Math.min(routinePageCount - 1, Math.round(track.scrollLeft / pageWidth)));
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
          onSelectKegel={handleSelectKegel}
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
            <div className="space-y-5">
              {MOVEMENT_ROUTINES[selectedTechnique.id] ? (
                <MovementRoutine
                  key={selectedTechnique.id}
                  routine={MOVEMENT_ROUTINES[selectedTechnique.id]}
                  soundEnabled={soundEnabled}
                  hapticsEnabled={true}
                  onSessionComplete={handleSessionComplete}
                  onSelectOtherRoutine={() => setActiveTab('techniques')}
                />
              ) : selectedTechnique.id === 'kegel-pelvic-floor' ? (
                <KegelExercise
                  soundEnabled={soundEnabled}
                  hapticsEnabled={true}
                  onSessionComplete={handleSessionComplete}
                  onSelectOtherRoutine={() => setActiveTab('techniques')}
                />
              ) : (
                <BreathingVisualizer
                  key={selectedTechnique.id}
                  technique={selectedTechnique}
                  soundEnabled={soundEnabled}
                  hapticsEnabled={true}
                  onSessionComplete={handleSessionComplete}
                  onSelectOtherRoutine={() => setActiveTab('techniques')}
                />
              )}

              <section className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Wind className="h-4 w-4 text-teal-400" /> Routines</h3>
                  <button onClick={() => setActiveTab('techniques')} className="text-[11px] font-semibold text-teal-400 hover:underline">All</button>
                </div>

                <div className="relative">
                  <div
                    ref={routinesTrackRef}
                    onScroll={handleRoutinesScroll}
                    className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 scrollbar-none"
                  >
                    {PRESET_TECHNIQUES.map((tech) => (
                      <button
                        key={tech.id}
                        onClick={() => setSelectedTechnique(tech)}
                        className={`w-[calc(50%-0.25rem)] min-w-0 shrink-0 snap-start rounded-xl border p-2.5 text-left transition ${selectedTechnique.id === tech.id ? 'border-teal-500 bg-teal-950/35 shadow-md shadow-teal-500/10' : 'border-slate-800 bg-slate-950/35 hover:border-slate-700'}`}
                      >
                        <span className="block truncate text-xs font-bold text-white lg:text-sm">{tech.name}</span>
                        <span className="mt-0.5 block truncate text-[10px] text-slate-400 lg:text-[11px]">{tech.subtitle}</span>
                        <span className="mt-1.5 block text-[10px] font-bold text-teal-300 lg:mt-2">{tech.inhaleTime}-{tech.holdInTime}-{tech.exhaleTime}-{tech.holdOutTime}</span>
                      </button>
                    ))}
                  </div>

                  {activeRoutinePage > 0 && (
                    <button
                      onClick={() => scrollToRoutinePage(activeRoutinePage - 1)}
                      className="absolute top-1/2 left-1 z-10 -translate-y-1/2 rounded-full border border-slate-700 bg-slate-950/90 p-1.5 text-slate-300 shadow-lg transition hover:text-white"
                      aria-label="Previous routines"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  )}
                  {activeRoutinePage < routinePageCount - 1 && (
                    <button
                      onClick={() => scrollToRoutinePage(activeRoutinePage + 1)}
                      className="absolute top-1/2 right-1 z-10 -translate-y-1/2 rounded-full border border-slate-700 bg-slate-950/90 p-1.5 text-slate-300 shadow-lg transition hover:text-white"
                      aria-label="Next routines"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <input
                  type="range"
                  min="0"
                  max={Math.max(0, routinePageCount - 1)}
                  step="1"
                  value={activeRoutinePage}
                  onChange={(e) => scrollToRoutinePage(Number(e.target.value))}
                  className="mt-2 w-full accent-teal-400 cursor-pointer"
                  aria-label="Scroll routines"
                />
              </section>
            </div>
          )}

          {activeTab === 'techniques' && (
            <TechniqueSelector
              techniques={PRESET_TECHNIQUES}
              selectedTechnique={selectedTechnique}
              onSelectTechnique={(tech) => {
                setSelectedTechnique(tech);
                setActiveTab('breathe');
              }}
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
