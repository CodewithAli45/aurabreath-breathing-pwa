'use client';

import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PWAInstaller: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Register Service Worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(
          (reg) => {
            console.log('AuraBreath Service Worker registered with scope:', reg.scope);
          },
          (err) => {
            console.warn('Service Worker registration failed:', err);
          }
        );
      });
    }

    // Capture install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const installedCheck = window.setTimeout(() => {
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
        setShowBanner(false);
      }
    }, 0);

    return () => {
      window.clearTimeout(installedCheck);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    if (choiceResult.outcome === 'accepted') {
      setIsInstalled(true);
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  if (!showBanner || isInstalled) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between gap-3 rounded-2xl border border-teal-500/40 bg-slate-900/95 p-3 shadow-2xl shadow-teal-500/10 backdrop-blur-2xl animate-slideUp md:left-auto md:right-5 md:w-80">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="rounded-xl border border-teal-500/30 bg-teal-500/20 p-2 text-teal-300">
          <Smartphone className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-white">Install AuraBreath</h4>
          <p className="truncate text-[11px] text-slate-400">Offline breathing, from your home screen</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={handleInstallClick}
          className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-teal-500 to-indigo-600 px-2.5 py-2 text-xs font-bold text-white shadow-md shadow-teal-500/20 transition hover:brightness-110"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>

        <button
          onClick={() => setShowBanner(false)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
