'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Clock, X, Check } from 'lucide-react';
import { recipesApi, usersApi, pantryApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatTime } from '@/lib/utils';

export default function CookPage() {
  const { id: slug } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuthStore();
  const [stepIndex, setStepIndex] = useState(0);
  const [timers, setTimers] = useState<Record<number, number>>({});
  const [runningTimers, setRunningTimers] = useState<Record<number, boolean>>({});
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const { data: recipe } = useQuery({
    queryKey: ['recipe', slug],
    queryFn: () => recipesApi.one(slug),
  });

  // Screen Wake Lock — écran toujours allumé
  useEffect(() => {
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then((lock) => {
        wakeLockRef.current = lock;
      }).catch(() => {});
    }
    return () => { wakeLockRef.current?.release().catch(() => {}); };
  }, []);

  // Tick des minuteurs
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const [key, val] of Object.entries(next)) {
          if (runningTimers[Number(key)] && val > 0) {
            next[Number(key)] = val - 1;
            changed = true;
            if (next[Number(key)] === 0) {
              // Notification sonore basique
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('⏰ Minuteur terminé !', { body: 'Passez à l\'étape suivante.' });
              }
            }
          }
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [runningTimers]);

  const historyMutation = useMutation({
    mutationFn: () => usersApi.addHistory(recipe.id),
  });

  const decrementMutation = useMutation({
    mutationFn: () => pantryApi.decrement(recipe.id, recipe.servings),
  });

  const handleFinish = useCallback(() => {
    if (user) {
      historyMutation.mutate();
      decrementMutation.mutate();
    }
    router.back();
  }, [user, recipe]);

  const startTimer = (stepIdx: number, seconds: number) => {
    setTimers((prev) => ({ ...prev, [stepIdx]: seconds }));
    setRunningTimers((prev) => ({ ...prev, [stepIdx]: true }));
  };

  const toggleTimer = (stepIdx: number) => {
    setRunningTimers((prev) => ({ ...prev, [stepIdx]: !prev[stepIdx] }));
  };

  const resetTimer = (stepIdx: number, seconds: number) => {
    setTimers((prev) => ({ ...prev, [stepIdx]: seconds }));
    setRunningTimers((prev) => ({ ...prev, [stepIdx]: false }));
  };

  if (!recipe) return null;

  const steps = recipe.steps ?? [];
  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const timerSeconds = timers[stepIndex];
  const timerRunning = runningTimers[stepIndex];
  const timerDone = timerSeconds === 0;

  return (
    <div className="cook-mode flex flex-col select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-safe-top pt-4 pb-4 border-b border-white/10">
        <button onClick={() => router.back()} className="p-2 rounded-2xl hover:bg-white/10">
          <X size={22} />
        </button>
        <div className="text-center">
          <p className="text-xs text-white/50 font-medium">Mode cuisine</p>
          <p className="text-sm font-outfit font-bold truncate max-w-40">{recipe.title}</p>
        </div>
        <div className="text-right">
          <span className="text-xs text-white/50">{stepIndex + 1}/{steps.length}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-white/10">
        <div
          className="h-full bg-brand-green transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Contenu étape */}
      <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6">
        {/* Numéro étape */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-green flex items-center justify-center font-outfit font-bold text-xl text-white shrink-0">
            {stepIndex + 1}
          </div>
          <div>
            <p className="text-xs text-white/40 uppercase tracking-wider">Étape</p>
            <p className="text-sm text-white/60">{step?.tip ? '💡 Astuce disponible' : ''}</p>
          </div>
        </div>

        {/* Instruction */}
        <p className="text-white text-xl leading-relaxed font-light">
          {step?.instruction}
        </p>

        {/* Astuce */}
        {step?.tip && (
          <div className="bg-brand-orange/20 rounded-2xl p-4 border border-brand-orange/30">
            <p className="text-brand-orange text-sm">💡 {step.tip}</p>
          </div>
        )}

        {/* Minuteur */}
        {step?.duration && (
          <div className="bg-white/10 rounded-2xl p-5 text-center">
            <div className={`text-5xl font-outfit font-bold mb-3 transition-colors ${timerDone ? 'text-brand-green' : 'text-white'}`}>
              {timerSeconds !== undefined
                ? formatTimer(timerSeconds)
                : formatTimer(step.duration)}
            </div>
            <div className="flex gap-3 justify-center">
              {timerSeconds === undefined ? (
                <button
                  onClick={() => startTimer(stepIndex, step.duration)}
                  className="btn-primary flex items-center gap-2 text-sm py-2"
                >
                  <Clock size={15} /> Démarrer
                </button>
              ) : (
                <>
                  <button
                    onClick={() => toggleTimer(stepIndex)}
                    className="btn-secondary flex items-center gap-2 text-sm py-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
                  >
                    {timerRunning ? 'Pause' : 'Reprendre'}
                  </button>
                  <button
                    onClick={() => resetTimer(stepIndex, step.duration)}
                    className="p-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white/60 text-sm"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="px-6 pb-safe-bottom pb-8 pt-4 border-t border-white/10">
        <div className="flex gap-3">
          <button
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center disabled:opacity-30 hover:bg-white/20"
          >
            <ChevronLeft size={24} />
          </button>

          {isLast ? (
            <button onClick={handleFinish} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Check size={18} /> Recette terminée !
            </button>
          ) : (
            <button
              onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              Étape suivante <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
