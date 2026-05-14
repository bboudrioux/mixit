'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useSearchStore } from '@/lib/store';

const TIME_OPTIONS = [
  { label: 'Peu importe', value: undefined },
  { label: '< 15 min', value: 15 },
  { label: '< 30 min', value: 30 },
  { label: '< 1h',     value: 60 },
];
const DIFFICULTY_OPTIONS = [
  { label: 'Tous', value: undefined },
  { label: 'Facile',  value: 'EASY' },
  { label: 'Moyen',   value: 'MEDIUM' },
  { label: 'Élaboré', value: 'HARD' },
];
const MEAL_OPTIONS = [
  { label: 'Tous', value: undefined },
  { label: 'Petit-déjeuner', value: 'BREAKFAST' },
  { label: 'Déjeuner', value: 'LUNCH' },
  { label: 'Dîner', value: 'DINNER' },
  { label: 'Snack', value: 'SNACK' },
  { label: 'Dessert', value: 'DESSERT' },
];
const PORTIONS = [1, 2, 3, 4, 6];

export function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { filters, setFilter, resetFilters } = useSearchStore();

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40 animate-fade-in" />
        <Dialog.Content className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white rounded-t-3xl z-50 p-6 pb-10 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="font-outfit text-lg font-bold">Filtres</Dialog.Title>
            <div className="flex gap-3">
              <button onClick={resetFilters} className="text-sm text-gray-400 hover:text-brand-orange">Réinitialiser</button>
              <Dialog.Close asChild>
                <button className="p-1"><X size={20} /></button>
              </Dialog.Close>
            </div>
          </div>

          <div className="space-y-6">
            {/* Mode */}
            <div>
              <p className="text-sm font-semibold mb-2">Mode de recherche</p>
              <div className="flex gap-2">
                {[{ label: 'Flexible', value: false }, { label: 'Strict', value: true }].map((o) => (
                  <button
                    key={String(o.value)}
                    onClick={() => setFilter('strict', o.value)}
                    className={`flex-1 py-2 rounded-2xl text-sm font-medium border transition-all ${filters.strict === o.value ? 'bg-brand-green text-white border-brand-green' : 'border-gray-200 text-gray-600'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {filters.strict ? 'Uniquement avec les ingrédients saisis' : 'Tolère quelques basiques manquants (sel, huile…)'}
              </p>
            </div>

            {/* Temps */}
            <div>
              <p className="text-sm font-semibold mb-2">Temps de préparation</p>
              <div className="flex flex-wrap gap-2">
                {TIME_OPTIONS.map((o) => (
                  <button
                    key={String(o.value)}
                    onClick={() => setFilter('maxTime', o.value)}
                    className={`px-4 py-2 rounded-2xl text-sm border transition-all ${filters.maxTime === o.value ? 'bg-brand-green text-white border-brand-green' : 'border-gray-200 text-gray-600'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulté */}
            <div>
              <p className="text-sm font-semibold mb-2">Difficulté</p>
              <div className="flex flex-wrap gap-2">
                {DIFFICULTY_OPTIONS.map((o) => (
                  <button
                    key={String(o.value)}
                    onClick={() => setFilter('difficulty', o.value)}
                    className={`px-4 py-2 rounded-2xl text-sm border transition-all ${filters.difficulty === o.value ? 'bg-brand-green text-white border-brand-green' : 'border-gray-200 text-gray-600'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Type de repas */}
            <div>
              <p className="text-sm font-semibold mb-2">Type de repas</p>
              <div className="flex flex-wrap gap-2">
                {MEAL_OPTIONS.map((o) => (
                  <button
                    key={String(o.value)}
                    onClick={() => setFilter('mealType', o.value)}
                    className={`px-4 py-2 rounded-2xl text-sm border transition-all ${filters.mealType === o.value ? 'bg-brand-green text-white border-brand-green' : 'border-gray-200 text-gray-600'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Portions */}
            <div>
              <p className="text-sm font-semibold mb-2">Portions</p>
              <div className="flex gap-2">
                {PORTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setFilter('servings', n)}
                    className={`w-12 h-10 rounded-2xl text-sm font-medium border transition-all ${filters.servings === n ? 'bg-brand-green text-white border-brand-green' : 'border-gray-200 text-gray-600'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button onClick={onClose} className="btn-primary w-full mt-6">
            Appliquer les filtres
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
