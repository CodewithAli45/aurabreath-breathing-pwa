'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, CheckCircle2, Sparkles, HelpCircle, X, ChevronRight, Wind } from 'lucide-react';
import { SessionRecord } from '@/types';
import { soundEngine } from '@/lib/audio';
import { saveSessionRecord } from '@/lib/storage';

interface KegelExerciseProps {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onSessionComplete: (session: SessionRecord, newBadges: string[]) => void;
  onSelectOtherRoutine: () => void;
}

type KegelPhase = 'idle' | 'prepare' | 'contract' | 'relax' | 'complete';

const CONTRACT_SECONDS = 5;
const RELAX_SECONDS = 5;
const TARGET_REPS = 10;

export const KegelExercise: React.FC<KegelExerciseProps> = ({
  soundEnabled,
  hapticsEnabled,
  onSessionComplete,
  onSelectOtherRoutine
}) => {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [phase, setPhase] = useState<KegelPhase>('idle');
  const [phaseTimer, setPhaseTimer] = useState(3);
  const [currentRep, setCurrentRep] = useState(1);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [moodBefore, setMoodBefore] = useState('Neutral');
  const [moodAfter, setMoodAfter] = useState('Relaxed');

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerCompletion = useCallback(() => {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    setShowMoodModal(true);
  }, []);

  const giveFeedback = useCallback(() => {
    if (soundEnabled) soundEngine.playChime(0.4);
    if (hapticsEnabled) soundEngine.triggerHaptics(true);
  }, [soundEnabled, hapticsEnabled]);

  const transitionToNextPhase = useCallback((currentPhase: KegelPhase) => {
    if (currentPhase === 'prepare') {
      setPhase('contract');
      setPhaseTimer(CONTRACT_SECONDS);
      giveFeedback();
    } else if (currentPhase === 'contract') {
      setPhase('relax');
      setPhaseTimer(RELAX_SECONDS);
      giveFeedback();
    } else if (currentPhase === 'relax') {
      if (currentRep >= TARGET_REPS) {
        setPhase('complete');
        setIsActive(false);
        triggerCompletion();
        return;
      }
      setCurrentRep((prev) => prev + 1);
      setPhase('contract');
      setPhaseTimer(CONTRACT_SECONDS);
      giveFeedback();
    }
  }, [currentRep, giveFeedback, triggerCompletion]);

  useEffect(() => {
    if (isActive && !isPaused && phase !== 'complete') {
      timerRef.current = setInterval(() => {
        setTotalElapsedSeconds((prev) => prev + 1);
        setPhaseTimer((prev) => {
          if (prev <= 1) {
            transitionToNextPhase(phase);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isPaused, phase, transitionToNextPhase]);

  const handleStart = () => {
    if (phase === 'complete' || phase === 'idle') {
      setPhase('prepare');
      setPhaseTimer(3);
      setCurrentRep(1);
      setTotalElapsedSeconds(0);
      giveFeedback();
    }
    setIsActive(true);
    setIsPaused(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setPhase('idle');
    setPhaseTimer(3);
    setCurrentRep(1);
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

  const handleSaveSession = () => {
    setShowMoodModal(false);
    const { session, newBadges } = saveSessionRecord({
      techniqueId: 'kegel-pelvic-floor',
      techniqueName: 'Kegel Exercise',
      timestamp: new Date().toISOString(),
      durationSeconds: Math.max(15, totalElapsedSeconds),
      cyclesCompleted: currentRep,
      moodBefore,
      moodAfter
    });
    onSessionComplete(session, newBadges);
  };

  const phaseInfo = {
    idle: { title: 'Ready to Begin', desc: 'Find a comfortable position and breathe normally. Tap Start when ready.' },
    prepare: { title: 'Get Ready', desc: 'Relax your stomach, thighs and buttocks. Breathe normally.' },
    contract: { title: 'Tighten & Lift', desc: 'Squeeze only your pelvic floor muscles and gently lift upward. Do not hold your breath.' },
    relax: { title: 'Fully Relax', desc: 'Release the contraction completely and let the muscles soften downward.' },
    complete: { title: 'Session Complete!', desc: 'Well done. Notice how your body feels and stay relaxed.' }
  }[phase];

  const ringProgress = ((currentRep - (phase === 'complete' ? 0 : 1)) + (phase === 'relax' || phase === 'complete' ? 1 : 0)) / TARGET_REPS;

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden flex flex-col items-center justify-between min-h-[430px] p-4 lg:min-h-[440px] lg:p-5 rounded-2xl backdrop-blur-2xl bg-slate-900/60 border border-slate-800/80 shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-slate-950 p-8' : ''
      }`}
    >
      <div className="flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full text-white shadow-sm inline-block mb-1.5" style={{ background: '#f472b6' }}>
            pelvic floor
          </span>
          <h2 className="truncate text-2xl font-extrabold text-white tracking-tight">Kegel Exercise</h2>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            onClick={() => setShowGuide(true)}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700/60 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white sm:flex-none sm:px-3.5 sm:py-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to do it</span>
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

      <div className="relative my-3 flex flex-col items-center justify-center lg:my-4">
        <div
          className="absolute rounded-full filter blur-3xl opacity-30 transition-all ease-in-out"
          style={{
            width: '220px',
            height: '220px',
            background: '#f472b6',
            transform: `scale(${phase === 'contract' ? 1.35 : phase === 'relax' ? 0.9 : 1})`,
            transitionDuration: '0.5s'
          }}
        />

        <div className="relative h-40 w-40 sm:h-56 sm:w-56 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle cx="50%" cy="50%" r="44%" className="stroke-slate-800/80 fill-none" strokeWidth="6" />
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className="fill-none transition-all duration-500"
              stroke="#f472b6"
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 140}
              strokeDashoffset={2 * Math.PI * 140 * (1 - Math.min(1, ringProgress))}
              strokeLinecap="round"
            />
          </svg>

          <div
            className="relative h-28 w-28 rounded-full flex flex-col items-center justify-center text-center p-3 shadow-2xl transition-all ease-in-out border border-white/20 sm:h-32 sm:w-32 sm:p-4"
            style={{
              background: `radial-gradient(circle, #f472b6dd 0%, #090d16 100%)`,
              transform: `scale(${phase === 'contract' ? 1.3 : phase === 'relax' ? 0.9 : 1})`,
              transitionDuration: '0.5s',
              boxShadow: '0 0 50px #f472b655'
            }}
          >
            <span className="text-4xl font-black text-white tracking-tighter drop-shadow-md">
              {phase === 'idle' ? 3 : phase === 'complete' ? '✓' : phaseTimer}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-pink-200 mt-1 opacity-90">
              {phase === 'idle' ? 'Ready' : phase === 'prepare' ? 'Get ready' : phase}
            </span>
          </div>
        </div>

        <div className="mt-2 max-w-md px-2 text-center sm:mt-3 sm:px-4">
          <h3 className="text-base font-bold tracking-tight text-slate-100 sm:mb-1 sm:text-xl">{phaseInfo.title}</h3>
          <p className="hidden text-sm font-medium text-slate-400 sm:block">{phaseInfo.desc}</p>
        </div>
      </div>

      <div className="mb-3 grid w-full max-w-md grid-cols-3 items-center rounded-xl border border-slate-800/80 bg-slate-950/70 p-2 text-center lg:p-2.5">
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Repetition</p>
          <p className="text-lg font-bold text-pink-300">{Math.min(currentRep, TARGET_REPS)} <span className="text-xs text-slate-500 font-normal">/ {TARGET_REPS}</span></p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Total Time</p>
          <p className="text-lg font-bold text-indigo-300">{Math.floor(totalElapsedSeconds / 60)}m {totalElapsedSeconds % 60}s</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Pattern</p>
          <p className="text-xs font-bold text-slate-300 mt-1">5s tighten / 5s relax</p>
        </div>
      </div>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
        {!isActive || isPaused ? (
          <button
            onClick={isActive ? () => setIsPaused(false) : handleStart}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white shadow-xl shadow-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-200"
            style={{ background: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)' }}
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isActive ? 'Resume' : 'Start Session'}</span>
          </button>
        ) : (
          <button
            onClick={() => setIsPaused(true)}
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
              className="flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-pink-500/10 text-pink-300 hover:bg-pink-500/20 border border-pink-500/30 font-semibold text-sm transition"
              title="Complete Session Now"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden sm:inline">Finish</span>
            </button>
          </>
        )}
      </div>

      {showGuide && typeof document !== 'undefined' && createPortal((
        <div className="modal-layer fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">About Kegel Exercises</h3>
                  <p className="text-xs text-slate-400 mt-1">Pelvic floor muscle training — not a breathing exercise</p>
                </div>
              </div>
              <button onClick={() => setShowGuide(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                Kegel exercises, also called pelvic floor muscle training, strengthen the muscles that support the bladder,
                rectum and uterus. These muscles can help you avoid releasing urine, stool or gas at the wrong time. They
                can benefit both women and men.
              </p>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <h4 className="font-bold text-white mb-2">1. Find the right muscles</h4>
                <p>
                  Imagine you are trying to stop passing gas, or gently stop urine flow midstream. The muscles you tighten
                  are your pelvic floor muscles. Only use the urine-stopping method to find them — do not make a habit of
                  stopping urine while using the toilet.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <h4 className="font-bold text-white mb-2">2. Use the correct technique</h4>
                <p>
                  Sit, lie down, or stand comfortably. Tighten and gently lift the pelvic floor muscles for 5 seconds,
                  then relax completely for 5 seconds. Keep your stomach, thighs and buttocks relaxed. Breathe normally
                  throughout — do not hold your breath or bear down.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <h4 className="font-bold text-white mb-2">3. Build gradually</h4>
                <p>
                  Beginners can start with 3-second holds and 3-second rests, then work up to 5–10 seconds. Aim for a set
                  of 10 repetitions and up to 2–3 sets per day. Stop if you feel pain or fatigue.
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-200">
                <Wind className="w-4 h-4 mt-0.5 shrink-0" />
                <p className="text-xs">
                  Unlike this app’s breathing routines, Kegels are a muscle exercise. This timer guides the tighten/relax
                  rhythm; your breath should stay free and natural. Check with a healthcare professional if you are unsure
                  these exercises are right for you.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-pink-500/20 hover:brightness-110 transition"
            >
              Got it
            </button>
          </div>
        </div>
      ), document.body)}

      {showMoodModal && typeof document !== 'undefined' && createPortal((
        <div className="modal-layer fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="text-center">
              <div className="inline-flex p-3 rounded-full bg-pink-500/10 text-pink-400 mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white">Session complete</h3>
              <p className="text-xs text-slate-400 mt-1">Log how you feel before and after</p>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-400 block mb-2">Feeling Before Exercise</label>
              <div className="grid grid-cols-5 gap-2">
                {['Anxious', 'Stressed', 'Tired', 'Neutral', 'Calm'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMoodBefore(m)}
                    className={`py-2 px-1 text-xs font-medium rounded-xl border transition ${
                      moodBefore === m ? 'bg-pink-500/20 border-pink-500 text-pink-300' : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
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
                      moodAfter === m ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveSession}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-pink-500/20 hover:brightness-110 transition"
            >
              Save & Complete Record
            </button>
          </div>
        </div>
      ), document.body)}
    </div>
  );
};
