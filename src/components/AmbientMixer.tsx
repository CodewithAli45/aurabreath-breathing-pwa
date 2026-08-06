'use client';

import React, { useState } from 'react';
import { AmbientSoundType } from '@/types';
import { soundEngine } from '@/lib/audio';
import { Waves, CloudRain, Disc, Radio, Volume2, X } from 'lucide-react';

interface AmbientMixerProps {
  currentSound: AmbientSoundType;
  volume: number;
  onSoundChange: (sound: AmbientSoundType, vol: number) => void;
}

export const AmbientMixer: React.FC<AmbientMixerProps> = ({ currentSound, volume, onSoundChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const ambientOptions: { type: AmbientSoundType; label: string; icon: React.ReactNode }[] = [
    { type: 'none', label: 'Off', icon: <X className="w-4 h-4" /> },
    { type: 'waves', label: 'Ocean Waves', icon: <Waves className="w-4 h-4" /> },
    { type: 'rain', label: 'Soft Rain', icon: <CloudRain className="w-4 h-4" /> },
    { type: 'binaural', label: '432Hz Binaural', icon: <Disc className="w-4 h-4" /> },
    { type: 'cosmic', label: 'Cosmic Synth', icon: <Radio className="w-4 h-4" /> }
  ];

  const handleSelectSound = (type: AmbientSoundType) => {
    onSoundChange(type, volume);
    if (type === 'none') {
      soundEngine.stopAmbient();
    } else {
      soundEngine.playAmbient(type, volume);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    onSoundChange(currentSound, newVol);
    soundEngine.setAmbientVolume(newVol);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] sm:bottom-6 sm:right-6">
      {isOpen ? (
        <div className="w-[min(18rem,calc(100vw-2rem))] p-4 rounded-3xl bg-slate-900/95 border border-slate-800 backdrop-blur-2xl shadow-2xl space-y-4 animate-scaleIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> Ambient Soundscape
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ambientOptions.map((opt) => (
              <button
                key={opt.type}
                onClick={() => handleSelectSound(opt.type)}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium border transition ${
                  currentSound === opt.type
                    ? 'bg-teal-500/20 border-teal-500 text-teal-300 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.icon}
                <span className="truncate">{opt.label}</span>
              </button>
            ))}
          </div>

          {currentSound !== 'none' && (
            <div className="pt-2 border-t border-slate-800/80 space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-slate-400">
                <span>Volume</span>
                <span>{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className={`flex items-center gap-2 px-4 py-3 rounded-full text-xs font-bold text-white shadow-xl transition-all hover:scale-105 ${
            currentSound !== 'none'
              ? 'bg-gradient-to-r from-teal-500 to-indigo-600 shadow-teal-500/25 ring-2 ring-teal-400/50'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Waves className="w-4 h-4 text-teal-300 animate-pulse" />
          <span>Ambient: {currentSound === 'none' ? 'Off' : currentSound}</span>
        </button>
      )}
    </div>
  );
};
