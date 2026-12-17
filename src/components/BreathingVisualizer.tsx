'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, CheckCircle2, ChevronRight, Sparkles, HelpCircle, X } from 'lucide-react';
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
  const [targetCycles] = useState<number>(technique.recommendedCycles);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Mood check state
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [moodBefore, setMoodBefore] = useState<string>('Neutral');
  const [moodAfter, setMoodAfter] = useState<string>('Peaceful');

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // The parent remounts this component when a routine changes, keeping a fresh session state.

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

  // Completion trigger
  const triggerCompletion = useCallback(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    setShowMoodModal(true);
  }, []);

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
  }, [currentCycle, targetCycles, technique, soundEnabled, hapticsEnabled, triggerCompletion]);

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
      className={`relative w-full overflow-hidden flex flex-col items-center justify-between min-h-[430px] p-4 lg:min-h-[440px] lg:p-5 rounded-2xl backdrop-blur-2xl bg-slate-900/60 border border-slate-800/80 shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-slate-950 p-8' : ''
      }`}
    >
      {/* Top Banner & Technique Info */}
      <div className="flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span 
            className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full text-white shadow-sm inline-block mb-1.5"
            style={{ background: technique.color }}
          >
            {technique.category}
          </span>
          <h2 className="truncate text-2xl font-extrabold text-white tracking-tight">
            {technique.name}
          </h2>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            onClick={() => setShowGuide(true)}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700/60 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white sm:flex-none sm:px-3.5 sm:py-1.5"
            title="About this routine"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Guide</span>
          </button>
          <button
            onClick={onSelectOtherRoutine}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700/60 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white sm:flex-none sm:px-3.5 sm:py-1.5"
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
      <div className="relative my-3 flex flex-col items-center justify-center lg:my-4">
        {/* Outer Luminous Glow Aura */}
        <div 
          className="absolute rounded-full filter blur-3xl opacity-30 transition-all ease-in-out"
          style={{
            width: '220px',
            height: '220px',
            background: technique.color,
            transform: `scale(${getCircleScale()})`,
            transitionDuration: `${getTransitionDuration()}s`
          }}
        />

        {/* Multi-layered SVG Wave Ring */}
        <div className="relative h-40 w-40 sm:h-56 sm:w-56 flex items-center justify-center">
          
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
            className="relative h-28 w-28 rounded-full flex flex-col items-center justify-center text-center p-3 shadow-2xl transition-all ease-in-out border border-white/20 sm:h-32 sm:w-32 sm:p-4"
            style={{
              background: `radial-gradient(circle, ${technique.color}dd 0%, #090d16 100%)`,
              transform: `scale(${getCircleScale()})`,
              transitionDuration: `${getTransitionDuration()}s`,
              boxShadow: `0 0 50px ${technique.color}55`
            }}
          >
            {/* Center Phase Countdown */}
            <span className="text-4xl font-black text-white tracking-tighter drop-shadow-md">
              {phase === 'idle' ? technique.inhaleTime : phase === 'complete' ? '✓' : phaseTimer}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-teal-200 mt-1 opacity-90">
              {phase === 'idle' ? 'Inhale' : phase}
            </span>
          </div>
        </div>

        {/* Live Phase Guidance & Text */}
        <div className="mt-2 max-w-md px-2 text-center sm:mt-3 sm:px-4">
          <h3 className="text-base font-bold tracking-tight text-slate-100 sm:mb-1 sm:text-xl">
            {promptInfo.title}
          </h3>
          <p className="hidden text-sm font-medium text-slate-400 sm:block">
            {promptInfo.desc}
          </p>
        </div>
      </div>

      {/* Session Progress Stats Bar */}
      <div className="mb-3 grid w-full max-w-md grid-cols-3 items-center rounded-xl border border-slate-800/80 bg-slate-950/70 p-2 text-center lg:p-2.5">
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Cycle</p>
          <p className="text-lg font-bold text-teal-300">
            {currentCycle} <span className="text-xs text-slate-500 font-normal">/ {targetCycles}</span>
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Total Time</p>
          <p className="text-lg font-bold text-indigo-300">
            {Math.floor(totalElapsedSeconds / 60)}m {totalElapsedSeconds % 60}s
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Pattern</p>
          <p className="text-xs font-bold text-slate-300 mt-1">
            {technique.inhaleTime}-{technique.holdInTime}-{technique.exhaleTime}-{technique.holdOutTime}
          </p>
        </div>
      </div>

      {/* Main Interactive Controls */}
      <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
        {!isActive || isPaused ? (
          <button
            onClick={isActive ? handleResume : handleStart}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white shadow-xl shadow-teal-500/20 hover:scale-105 active:scale-95 transition-all duration-200"
            style={{ background: technique.accentGradient }}
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isActive ? 'Resume' : 'Start Session'}</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-600 text-white shadow-xl shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all duration-200"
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

      {/* Routine Guide Modal */}
      {showGuide && typeof document !== 'undefined' && createPortal((

        <div className="modal-layer fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{technique.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{technique.subtitle}</p>
                </div>
              </div>
              <button onClick={() => setShowGuide(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{technique.description}</p>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <h4 className="text-sm font-bold text-white mb-3">Breathing pattern</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-xl bg-teal-500/10 border border-teal-500/20 p-2 text-teal-300"><strong className="block text-base">{technique.inhaleTime}s</strong>Inhale</div>
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-2 text-indigo-300"><strong className="block text-base">{technique.holdInTime}s</strong>Hold in</div>
                <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/20 p-2 text-cyan-300"><strong className="block text-base">{technique.exhaleTime}s</strong>Exhale</div>
                <div className="rounded-xl bg-purple-500/10 border border-purple-500/20 p-2 text-purple-300"><strong className="block text-base">{technique.holdOutTime}s</strong>Rest</div>
              </div>
              <p className="text-xs text-slate-400 mt-3">Recommended: {technique.recommendedCycles} cycles. Breathe through your nose when comfortable and keep the rhythm smooth.</p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-2">Potential benefits</h4>
              <ul className="space-y-2">
                {technique.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2 text-sm text-slate-300">
                    <Sparkles className="w-4 h-4 mt-0.5 shrink-0" style={{ color: technique.color }} />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-3.5 rounded-2xl text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
              style={{ background: technique.accentGradient }}
            >
              Start with this routine
            </button>
          </div>
        </div>
      ), document.body)}

      {/* Mood Check-In Modal */}
      {showMoodModal && typeof document !== 'undefined' && createPortal((

        <div className="modal-layer fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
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
      ), document.body)}
    </div>
  );
};
