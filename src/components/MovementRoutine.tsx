'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, CheckCircle2, Sparkles, HelpCircle, X, ChevronRight } from 'lucide-react';
import { SessionRecord } from '@/types';
import { MovementRoutine as MovementRoutineData } from '@/data/movementRoutines';
import { soundEngine } from '@/lib/audio';
import { saveSessionRecord } from '@/lib/storage';

interface MovementRoutineProps {
  routine: MovementRoutineData;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onSessionComplete: (session: SessionRecord, newBadges: string[]) => void;
  onSelectOtherRoutine: () => void;
}

type MovementPhase = 'idle' | 'prepare' | 'active' | 'rest' | 'complete';

export const MovementRoutine: React.FC<MovementRoutineProps> = ({
  routine,
  soundEnabled,
  hapticsEnabled,
  onSessionComplete,
  onSelectOtherRoutine
}) => {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [phase, setPhase] = useState<MovementPhase>('idle');
  const [phaseTimer, setPhaseTimer] = useState(3);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [moodBefore, setMoodBefore] = useState('Neutral');
  const [moodAfter, setMoodAfter] = useState('Energized');

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const step = routine.steps[Math.min(currentStep, routine.steps.length - 1)];

  const triggerCompletion = useCallback(() => {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    setShowMoodModal(true);
  }, []);

  const giveFeedback = useCallback(() => {
    if (soundEnabled) soundEngine.playChime(0.35);
    if (hapticsEnabled) soundEngine.triggerHaptics(true);
  }, [soundEnabled, hapticsEnabled]);

  const advance = useCallback((currentPhase: MovementPhase) => {
    if (currentPhase === 'prepare') {
      setPhase('active');
      setPhaseTimer(step.seconds);
      giveFeedback();
      return;
    }

    if (currentPhase === 'active') {
      if (currentStep >= routine.steps.length - 1) {
        setPhase('complete');
        setIsActive(false);
        triggerCompletion();
        return;
      }
      setPhase('rest');
      setPhaseTimer(5);
      setCurrentStep((prev) => prev + 1);
      giveFeedback();
      return;
    }

    if (currentPhase === 'rest') {
      setPhase('active');
      setPhaseTimer(routine.steps[Math.min(currentStep, routine.steps.length - 1)].seconds);
      giveFeedback();
    }
  }, [currentStep, giveFeedback, routine.steps, step.seconds, triggerCompletion]);

  useEffect(() => {
    if (isActive && !isPaused && phase !== 'complete') {
      timerRef.current = setInterval(() => {
        setTotalElapsedSeconds((prev) => prev + 1);
        setPhaseTimer((prev) => {
          if (prev <= 1) {
            advance(phase);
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
  }, [isActive, isPaused, phase, advance]);

  const handleStart = () => {
    if (phase === 'complete' || phase === 'idle') {
      setPhase('prepare');
      setPhaseTimer(3);
      setCurrentStep(0);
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
    setCurrentStep(0);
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
      techniqueId: routine.id,
      techniqueName: routine.name,
      timestamp: new Date().toISOString(),
      durationSeconds: Math.max(15, totalElapsedSeconds),
      cyclesCompleted: Math.min(currentStep + 1, routine.steps.length),
      moodBefore,
      moodAfter
    });
    onSessionComplete(session, newBadges);
  };

  const phaseInfo = phase === 'idle'
    ? { title: 'Ready to Begin', desc: 'Wear comfortable clothing, keep water nearby and move at your own pace.' }
    : phase === 'prepare'
      ? { title: 'Get Ready', desc: routine.dailyNote }
      : phase === 'rest'
        ? { title: 'Short Rest', desc: 'Relax for a moment, then continue with the next movement.' }
        : phase === 'complete'
          ? { title: 'Routine Complete!', desc: 'Notice your energy and how your body feels.' }
          : { title: step.title, desc: step.instruction };

  const progress = phase === 'complete' ? 1 : currentStep / routine.steps.length;

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden flex flex-col items-center justify-between min-h-[430px] p-4 lg:min-h-[440px] lg:p-5 rounded-2xl backdrop-blur-2xl bg-slate-900/60 border border-slate-800/80 shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-slate-950 p-8' : ''
      }`}
    >
      <div className="flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full text-white shadow-sm inline-block mb-1.5" style={{ background: routine.color }}>
            morning movement
          </span>
          <h2 className="truncate text-2xl font-extrabold text-white tracking-tight">{routine.name}</h2>
          <p className="mt-1 hidden text-xs font-medium text-slate-400 sm:block">{routine.subtitle}</p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            onClick={() => setShowGuide(true)}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700/60 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white sm:flex-none sm:px-3.5 sm:py-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Full Guide</span>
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
            background: routine.color,
            transform: `scale(${phase === 'active' ? 1.2 : 1})`,
            transitionDuration: '0.6s'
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
              stroke={routine.color}
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 140}
              strokeDashoffset={2 * Math.PI * 140 * (1 - Math.min(1, progress))}
              strokeLinecap="round"
            />
          </svg>

          <div
            className="relative h-28 w-28 rounded-full flex flex-col items-center justify-center text-center p-3 shadow-2xl transition-all ease-in-out border border-white/20 sm:h-32 sm:w-32 sm:p-4"
            style={{
              background: `radial-gradient(circle, ${routine.color}dd 0%, #090d16 100%)`,
              transform: `scale(${phase === 'active' ? 1.12 : 1})`,
              transitionDuration: '0.6s',
              boxShadow: `0 0 50px ${routine.color}55`
            }}
          >
            <span className="text-4xl font-black text-white tracking-tighter drop-shadow-md">
              {phase === 'idle' ? 3 : phase === 'complete' ? '✓' : phaseTimer}
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-white/80 mt-1">
              {phase === 'idle' ? 'Ready' : phase === 'prepare' ? 'Starts in' : phase === 'rest' ? 'Rest' : phase}
            </span>
          </div>
        </div>

        <div className="mt-2 max-w-md px-2 text-center sm:mt-3 sm:px-4">
          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: routine.color }}>
            {phase === 'active' || phase === 'rest' ? `${step.label} · Step ${currentStep + 1} of ${routine.steps.length}` : 'Morning routine'}
          </p>
          <h3 className="text-base font-bold tracking-tight text-slate-100 sm:mb-1 sm:text-xl">{phaseInfo.title}</h3>
          <p className="hidden text-sm font-medium text-slate-400 sm:block">{phaseInfo.desc}</p>
        </div>
      </div>

      <div className="mb-3 grid w-full max-w-md grid-cols-3 items-center rounded-xl border border-slate-800/80 bg-slate-950/70 p-2 text-center lg:p-2.5">
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Progress</p>
          <p className="text-lg font-bold" style={{ color: routine.color }}>{Math.round(progress * 100)}%</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Total Time</p>
          <p className="text-lg font-bold text-indigo-300">{Math.floor(totalElapsedSeconds / 60)}m {totalElapsedSeconds % 60}s</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Steps</p>
          <p className="text-xs font-bold text-slate-300 mt-1">{Math.min(currentStep + 1, routine.steps.length)} / {routine.steps.length}</p>
        </div>
      </div>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
        {!isActive || isPaused ? (
          <button
            onClick={isActive ? () => setIsPaused(false) : handleStart}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
            style={{ background: routine.accentGradient }}
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isActive ? 'Resume' : 'Start Routine'}</span>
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
              title="Reset Routine"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={handleFinishEarly}
              className="flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-teal-500/10 text-teal-300 hover:bg-teal-500/20 border border-teal-500/30 font-semibold text-sm transition"
              title="Complete Routine Now"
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
                <div className="p-3 rounded-2xl text-white border border-white/10" style={{ background: `${routine.color}22` }}>
                  <HelpCircle className="w-6 h-6" style={{ color: routine.color }} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{routine.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{routine.subtitle}</p>
                </div>
              </div>
              <button onClick={() => setShowGuide(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{routine.description}</p>
            <p className="text-xs text-slate-400">{routine.dailyNote}</p>

            <div>
              <h4 className="text-sm font-bold text-white mb-2">Step-by-step guide</h4>
              <ol className="space-y-2">
                {routine.steps.map((item, index) => (
                  <li key={item.title} className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: routine.color }}>
                      {index + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-white">{item.title}</p>
                        <span className="text-[10px] font-semibold uppercase text-slate-500">{item.label} · {item.seconds}s</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.instruction}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
              Move slowly, breathe naturally and stop if you feel pain, dizziness or unusual discomfort. If you have a health condition, injury, are pregnant or are unsure whether exercise is suitable, ask a healthcare professional first.
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-3.5 rounded-2xl text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
              style={{ background: routine.accentGradient }}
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
              <div className="inline-flex p-3 rounded-full text-white mb-3" style={{ background: `${routine.color}22`, color: routine.color }}>
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white">Routine complete</h3>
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
                      moodBefore === m ? 'bg-teal-500/20 border-teal-500 text-teal-300' : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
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
              className="w-full py-3.5 rounded-2xl text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
              style={{ background: routine.accentGradient }}
            >
              Save & Complete Record
            </button>
          </div>
        </div>
      ), document.body)}
    </div>
  );
};
