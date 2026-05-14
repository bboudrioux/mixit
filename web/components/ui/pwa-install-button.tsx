'use client';

import { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';

type Platform = 'android' | 'ios' | 'desktop' | null;

function detectPlatform(): Platform {
  if (typeof window === 'undefined') return null;
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaInstallButtonProps {
  variant?: 'hero' | 'bar';
  className?: string;
}

export function PwaInstallButton({ variant = 'bar', className }: PwaInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<Platform>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());
    setReady(true);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setInstalled(true));

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!ready || installed) return null;

  // Sur iOS, toujours montrer le bouton (pas de beforeinstallprompt sur Safari)
  const isIos = platform === 'ios';
  // Sur Android/Desktop, n'afficher que si le prompt est disponible
  const canInstall = isIos || deferredPrompt !== null;

  if (!canInstall) return null;

  const handleInstall = async () => {
    if (isIos) {
      setShowIosHint((v) => !v);
      return;
    }
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (variant === 'hero') {
    return (
      <div className={className}>
        <button
          onClick={handleInstall}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full
                     bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]
                     font-semibold text-sm hover:border-[var(--green)] transition-all"
        >
          {isIos ? <Share size={16} /> : <Download size={16} />}
          {isIos ? 'Installer sur iOS' : "Installer l'app"}
        </button>
        {showIosHint && (
          <p className="mt-2 text-xs text-[var(--text-muted)] text-center">
            Appuie sur <strong>Partager</strong> → <strong>Sur l'écran d'accueil</strong>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
        <button
          onClick={handleInstall}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full
                     bg-white text-[#0F172A] font-bold text-sm
                     hover:bg-gray-100 transition-all"
        >
          {isIos ? '🍎 iOS / Safari' : '🤖 Android / Chrome'}
        </button>
        {!isIos && (
          <button
            onClick={handleInstall}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full
                       bg-[#1E293B] text-white border border-[#334155] font-bold text-sm
                       hover:bg-[#334155] transition-all"
          >
            💻 Desktop
          </button>
        )}
      </div>
      {showIosHint && (
        <p className="mt-3 text-sm text-[#64748B] text-center">
          Appuie sur <strong className="text-white">Partager ↑</strong> → <strong className="text-white">Sur l'écran d'accueil</strong>
        </p>
      )}
    </div>
  );
}
