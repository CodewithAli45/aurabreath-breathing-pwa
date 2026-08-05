'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, CheckCircle2, ChevronRight, Volume2, Sparkles } from 'lucide-react';
import { BreathingTechnique, BreathPhase, SessionRecord } from '@/types';
import { soundEngine } from '@/lib/audio';
import { saveSessionRecord } from '@/lib/storage';

interface BreathingVisualizerProps {
  technique: BreathingTechnique;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onSessionComplete: (session: SessionRecord, newBadges: string[]) => void;
  onSelectOtherRoutine: () => void;
}

export const BreathingVisualizer: React.FC<BreathingVisualizerProps> = ({
  technique,
  soundEnabled,
  hapticsEnabled,
  onSessionComplete,
  onSelectOtherRoutine
}) => {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [phaseTimer, setPhaseTimer] = useState<number>(technique.inhaleTime);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const [targetCycles, setTargetCycles] = useState<number>(technique.recommendedCycles);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Mood check state
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [moodBefore, setMoodBefore] = useState<string>('Neutral');
  const [moodAfter, setMoodAfter] = useState<string>('Peaceful');

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset when technique changes
  useEffect(() => {
    setIsActive(false);
    setIsPaused(false);
    setPhase('idle');
    setPhaseTimer(technique.inhaleTime);
    setCurrentCycle(1);
    setTargetCycles(technique.recommendedCycles);
    setTotalElapsedSeconds(0);
  }, [technique]);

  // Phase Prompt Messages
  const getPhasePrompt = useCallback(() => {
    switch (phase) {
      case 'inhale':
        return { title: 'Inhale Slowly', desc: 'Breathe in deeply through your nose, expanding your diaphragm' };
      case 'holdIn':
        return { title: 'Hold Breath', desc: 'Keep your breath held gently without straining' };
      case 'exhale':
        return { title: 'Exhale Slowly', desc: 'Release the breath smoothly through your mouth' };
      case 'holdOut':
        return { title: 'Rest & Pause', desc: 'Stay relaxed before the next inhalation' };
      case 'complete':
        return { title: 'Session Completed!', desc: 'Take a moment to feel the serenity in your body' };
      default:
        return { title: 'Ready to Begin', desc: 'Find a comfortable seat and press Start when ready' };
    }
  }, [phase]);

  // Phase switching handler
  const transitionToNextPhase = useCallback((currentPhase: BreathPhase) => {
    let nextPhase: BreathPhase = 'idle';

    if (currentPhase === 'idle' || currentPhase === 'holdOut') {
      // Start of new cycle
      if (currentPhase === 'holdOut') {
        if (currentCycle >= targetCycles) {
          // Finished all cycles!
          setPhase('complete');
          setIsActive(false);
          triggerCompletion();
          return;
        }
        setCurrentCycle(prev => prev + 1);
      }
      nextPhase = 'inhale';
      setPhaseTimer(technique.inhaleTime);
    } else if (currentPhase === 'inhale') {
      if (technique.holdInTime > 0) {
        nextPhase = 'holdIn';
        setPhaseTimer(technique.holdInTime);
      } else {
        nextPhase = 'exhale';
        setPhaseTimer(technique.exhaleTime);
      }
    } else if (currentPhase === 'holdIn') {
      nextPhase = 'exhale';
      setPhaseTimer(technique.exhaleTime);
    } else if (currentPhase === 'exhale') {
      if (technique.holdOutTime > 0) {
        nextPhase = 'holdOut';
        setPhaseTimer(technique.holdOutTime);
      } else {
        if (currentCycle >= targetCycles) {
          setPhase('complete');
          setIsActive(false);
          triggerCompletion();
          return;
        }
        setCurrentCycle(prev => prev + 1);
        nextPhase = 'inhale';
        setPhaseTimer(technique.inhaleTime);
      }
    }

    setPhase(nextPhase);

    // Audio & Haptic feedback on transition
    if (soundEnabled) {
      soundEngine.playChime(0.5);
    }
    if (hapticsEnabled) {
      soundEngine.triggerHaptics(true);
    }
  }, [currentCycle, targetCycles, technique, soundEnabled, hapticsEnabled]);

  // Completion trigger
  const triggerCompletion = useCallback(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    setShowMoodModal(true);
  }, []);

  // Main Timer Loop
  useEffect(() => {
    if (isActive && !isPaused && phase !== 'complete') {
      timerRef.current = setInterval(() => {
        setTotalElapsedSeconds(prev => prev + 1);
        setPhaseTimer(prev => {
          if (prev <= 1) {
            transitionToNextPhase(phase);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isPaused, phase, transitionToNextPhase]);

  // Controls
  const handleStart = () => {
    if (phase === 'complete' || phase === 'idle') {
      setPhase('inhale');
      setPhaseTimer(technique.inhaleTime);
      setCurrentCycle(1);
      setTotalElapsedSeconds(0);
      if (soundEnabled) soundEngine.playChime(0.6);
    }
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(true);
  };

  const handleResume = () => {
    setIsPaused(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setPhase('idle');
    setPhaseTimer(technique.inhaleTime);
    setCurrentCycle(1);
    setTotalElapsedSeconds(0);
  };

  const handleFinishEarly = () => {
    setIsActive(false);
    setPhase('complete');
    triggerCompletion();
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Submit Mood Check-in & Save Session
  const handleSaveMood = () => {
    setShowMoodModal(false);
    const { session, newBadges } = saveSessionRecord({
      techniqueId: technique.id,
      techniqueName: technique.name,
      timestamp: new Date().toISOString(),
      durationSeconds: Math.max(15, totalElapsedSeconds),
      cyclesCompleted: currentCycle,
      moodBefore,
      moodAfter
    });
    onSessionComplete(session, newBadges);
  };

  // Calculate visualizer scaling factor for animations
  const getCircleScale = () => {
    if (phase === 'idle' || phase === 'complete') return 1.0;
    if (phase === 'inhale') return 1.45;
    if (phase === 'holdIn') return 1.45;
    if (phase === 'exhale') return 0.85;
    if (phase === 'holdOut') return 0.85;
    return 1.0;
  };

  const getTransitionDuration = () => {
    if (phase === 'inhale') return technique.inhaleTime;
    if (phase === 'exhale') return technique.exhaleTime;
    if (phase === 'holdIn') return technique.holdInTime;
    if (phase === 'holdOut') return technique.holdOutTime;
    return 1;
  };

  const promptInfo = getPhasePrompt();

  return (
    <div 
      ref={containerRef}
      className={`relative w-full flex flex-col items-center justify-between min-h-[620px] p-6 lg:p-10 rounded-3xl backdrop-blur-2xl bg-slate-900/60 border border-slate-800/80 shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-slate-950 p-8' : ''
      }`}
    >
      {/* Top Banner & Technique Info */}
      <div className="w-full flex items-center justify-between gap-4">
        <div>
          <span 
            className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full text-white shadow-sm inline-block mb-1.5"
            style={{ background: technique.color }}
          >
            {technique.category}
          </span>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            {technique.name}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onSelectOtherRoutine}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-semibold border border-slate-700/60 transition flex items-center gap-1"
          >
            <span>Change Routine</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700/60 transition"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center Breathing Visualizer Engine */}
      <div className="relative my-10 flex flex-col items-center justify-center">
        {/* Outer Luminous Glow Aura */}
        <div 
          className="absolute rounded-full filter blur-3xl opacity-30 transition-all ease-in-out"
          style={{
            width: '320px',
            height: '320px',
            background: technique.color,
            transform: `scale(${getCircleScale()})`,
            transitionDuration: `${getTransitionDuration()}s`
          }}
        />

        {/* Multi-layered SVG Wave Ring */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          
          {/* Static Background Arc */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className="stroke-slate-800/80 fill-none"
              strokeWidth="6"
            />
            {/* Cycle Progress Ring */}
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className="fill-none transition-all duration-500"
              stroke={technique.color}
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 140}
              strokeDashoffset={2 * Math.PI * 140 * (1 - (currentCycle - 1) / Math.max(1, targetCycles))}
              strokeLinecap="round"
            />
          </svg>

          {/* Dynamic Scaling Breath Orb */}
          <div 
            className="relative w-44 h-44 rounded-full flex flex-col items-center justify-center text-center p-4 shadow-2xl transition-all ease-in-out border border-white/20"
            style={{
              background: `radial-gradient(circle, ${technique.color}dd 0%, #090d16 100%)`,
              transform: `scale(${getCircleScale()})`,
              transitionDuration: `${getTransitionDuration()}s`,
              boxShadow: `0 0 50px ${technique.color}55`
            }}
          >
            {/* Center Phase Countdown */}
            <span className="text-4xl sm:text-5xl font-black text-white tracking-tighter drop-shadow-md">
              {phase === 'idle' ? technique.inhaleTime : phase === 'complete' ? '✓' : phaseTimer}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-teal-200 mt-1 opacity-90">
              {phase === 'idle' ? 'Inhale' : phase}
            </span>
          </div>
        </div>

        {/* Live Phase Guidance & Text */}
        <div className="mt-8 text-center max-w-md px-4">
          <h3 className="text-xl font-bold text-slate-100 mb-1 tracking-tight">
            {promptInfo.title}
          </h3>
          <p className="text-sm text-slate-400 font-medium">
            {promptInfo.desc}
          </p>
        </div>
      </div>

      {/* Session Progress Stats Bar */}
      <div className="w-full max-w-md bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3.5 mb-6 flex items-center justify-around text-center">
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Cycle</p>
          <p className="text-lg font-bold text-teal-300">
            {currentCycle} <span className="text-xs text-slate-500 font-normal">/ {targetCycles}</span>
          </p>
        </div>
        <div className="h-8 w-px bg-slate-800" />
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Total Time</p>
          <p className="text-lg font-bold text-indigo-300">
            {Math.floor(totalElapsedSeconds / 60)}m {totalElapsedSeconds % 60}s
          </p>
        </div>
        <div className="h-8 w-px bg-slate-800" />
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Pattern</p>
          <p className="text-xs font-bold text-slate-300 mt-1">
            {technique.inhaleTime}-{technique.holdInTime}-{technique.exhaleTime}-{technique.holdOutTime}
          </p>
        </div>
      </div>

      {/* Main Interactive Controls */}
      <div className="flex items-center gap-4">
        {!isActive || isPaused ? (
          <button
            onClick={isActive ? handleResume : handleStart}
            className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-base text-white shadow-xl shadow-teal-500/20 hover:scale-105 active:scale-95 transition-all duration-200"
            style={{ background: technique.accentGradient }}
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isActive ? 'Resume' : 'Start Session'}</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-base bg-amber-500 hover:bg-amber-600 text-white shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Pause className="w-5 h-5 fill-current" />
            <span>Pause</span>
          </button>
        )}

        {(isActive || totalElapsedSeconds > 0) && (
          <>
            <button
              onClick={handleReset}
              className="p-3.5 rounded-2xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 transition"
              title="Reset Session"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={handleFinishEarly}
              className="flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-teal-500/10 text-teal-300 hover:bg-teal-500/20 border border-teal-500/30 font-semibold text-sm transition"
              title="Complete Session Now"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden sm:inline">Finish</span>
            </button>
          </>
        )}
      </div>

      {/* Mood Check-In Modal */}
      {showMoodModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="text-center">
              <div className="inline-flex p-3 rounded-full bg-teal-500/10 text-teal-400 mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white">How do you feel now?</h3>
              <p className="text-xs text-slate-400 mt-1">Track your emotional wellness transformation</p>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-400 block mb-2">Feeling Before Exercise</label>
              <div className="grid grid-cols-5 gap-2">
                {['Anxious', 'Stressed', 'Tired', 'Neutral', 'Calm'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMoodBefore(m)}
                    className={`py-2 px-1 text-xs font-medium rounded-xl border transition ${
                      moodBefore === m
                        ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-400 block mb-2">Feeling Right Now</label>
              <div className="grid grid-cols-5 gap-2">
                {['Peaceful', 'Energized', 'Focused', 'Relaxed', 'Refreshed'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMoodAfter(m)}
                    className={`py-2 px-1 text-xs font-medium rounded-xl border transition ${
                      moodAfter === m
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveMood}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-teal-500/20 hover:brightness-110 transition"
            >
              Save & Complete Record
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
