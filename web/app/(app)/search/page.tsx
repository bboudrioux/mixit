'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, X, SlidersHorizontal, ChevronRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { ingredientsApi, matchingApi } from '@/lib/api';
import { useSearchStore } from '@/lib/store';
import { cn, formatTime, getDifficultyLabel, getCategoryLabel } from '@/lib/utils';
import { FilterSheet } from '@/components/ingredient/filter-sheet';
import { RecipeImage } from '@/components/ui/recipe-image';
import { fadeUp, stagger } from '@/lib/animations';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const { selectedIngredients, addIngredient, removeIngredient, clearIngredients, filters } = useSearchStore();

  const { data: suggestions = [] } = useQuery({
    queryKey: ['ingredients', 'search', query],
    queryFn: () => ingredientsApi.search(query),
    enabled: query.length >= 2,
    staleTime: 1000 * 30,
  });

  const { data: contextSuggestions = [] } = useQuery({
    queryKey: ['ingredients', 'suggestions', selectedIngredients.map((i) => i.id)],
    queryFn: () => ingredientsApi.suggestions(selectedIngredients.map((i) => i.id)),
    enabled: selectedIngredients.length > 0 && query.length < 2,
  });

  const { data: results, mutate: runMatch, isPending: isMatching } = useMutation({
    mutationFn: () =>
      matchingApi.match({
        ingredientIds: selectedIngredients.map((i) => i.id),
        ...filters,
      }),
  });

  const handleSelect = useCallback(
    (ingredient: any) => {
      addIngredient(ingredient);
      setQuery('');
    },
    [addIngredient],
  );

  const handleSearch = useCallback(() => {
    if (selectedIngredients.length === 0) return;
    runMatch();
  }, [selectedIngredients, runMatch]);

  const shownSuggestions = query.length >= 2 ? suggestions : contextSuggestions;

  return (
    <motion.div
      className="space-y-4"
      initial="hidden"
      animate="visible"
      variants={stagger(0.08)}
    >
      <motion.div variants={fadeUp} className="flex items-center justify-between pt-2">
        <h1 className="font-outfit text-2xl font-bold">Mes ingrédients</h1>
        <button
          onClick={() => setShowFilters(true)}
          className="relative p-2 rounded-2xl transition-colors"
          style={{ background: 'var(--bg-muted)' }}
        >
          <SlidersHorizontal size={20} />
          {(filters.maxTime || filters.difficulty || filters.mealType) && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ background: 'var(--orange)' }} />
          )}
        </button>
      </motion.div>

      {/* Barre de saisie */}
      <motion.div variants={fadeUp} className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-placeholder)' }} />
        <input
          className="input pl-11 pr-4"
          placeholder="Ajouter un ingrédient…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && shownSuggestions.length > 0) handleSelect(shownSuggestions[0]);
          }}
        />
        {query && (
          <button className="absolute right-4 top-1/2 -translate-y-1/2" onClick={() => setQuery('')}>
            <X size={16} style={{ color: 'var(--text-placeholder)' }} />
          </button>
        )}
      </motion.div>

      {/* Suggestions dropdown */}
      {shownSuggestions.length > 0 && (
        <div className="card -mt-1 max-h-56 overflow-y-auto divide-y" style={{ borderColor: 'var(--border)' }}>
          {query.length < 2 && (
            <p className="px-4 py-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Souvent associés à vos ingrédients
            </p>
          )}
          {shownSuggestions.map((ing: any) => (
            <button
              key={ing.id}
              onClick={() => handleSelect(ing)}
              disabled={selectedIngredients.some((s) => s.id === ing.id)}
              className="w-full flex items-center justify-between px-4 py-3 transition-colors disabled:opacity-40"
              style={{ color: 'var(--text)' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-subtle)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '')}
            >
              <span className="text-sm">{ing.name}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{getCategoryLabel(ing.category)}</span>
            </button>
          ))}
        </div>
      )}

      {/* Chips ingrédients sélectionnés */}
      {selectedIngredients.length > 0 && (
        <motion.div variants={fadeUp}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {selectedIngredients.length} ingrédient{selectedIngredients.length > 1 ? 's' : ''}
            </span>
            <button
              onClick={clearIngredients}
              className="text-xs hover:opacity-80 transition-opacity"
              style={{ color: 'var(--orange)' }}
            >
              Tout effacer
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedIngredients.map((ing) => (
              <span key={ing.id} className="badge-green">
                {ing.name}
                <button onClick={() => removeIngredient(ing.id)} className="ml-1 hover:opacity-70">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Bouton Mixer */}
      <motion.div variants={fadeUp}>
        <button
          onClick={handleSearch}
          disabled={selectedIngredients.length === 0 || isMatching}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {isMatching ? (
            <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>🍳 Trouver des recettes</>
          )}
        </button>
      </motion.div>

      {/* Résultats */}
      {results && (
        <motion.section
          className="space-y-3"
          initial="hidden"
          animate="visible"
          variants={stagger(0.06)}
        >
          <motion.div variants={fadeUp} className="flex items-center justify-between">
            <h2 className="font-outfit font-bold text-lg">
              {results.length} recette{results.length > 1 ? 's' : ''} trouvée{results.length > 1 ? 's' : ''}
            </h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {filters.strict ? 'Mode strict' : 'Mode flexible'}
            </span>
          </motion.div>

          {results.length === 0 ? (
            <motion.div variants={fadeUp} className="card p-8 text-center">
              <p className="text-4xl mb-3">😕</p>
              <p className="font-outfit font-semibold">Aucune recette trouvée</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                Essayez d'ajouter d'autres ingrédients ou activez le mode flexible
              </p>
            </motion.div>
          ) : (
            results.map((result: any) => (
              <motion.div key={result.recipe.id} variants={fadeUp}>
                <ResultCard result={result} />
              </motion.div>
            ))
          )}
        </motion.section>
      )}

      <FilterSheet open={showFilters} onClose={() => setShowFilters(false)} />
    </motion.div>
  );
}

function ResultCard({ result }: { result: any }) {
  const { recipe, score, missingIngredients } = result;

  return (
    <Link href={`/recipe/${recipe.slug}`}>
      <div className="card p-4 flex gap-4 hover:border-[var(--green)] transition-all active:scale-[0.99]">
        <div className="w-20 h-20 rounded-2xl shrink-0 overflow-hidden">
          <RecipeImage
            imageUrl={recipe.imageUrl}
            mealType={recipe.mealType}
            title={recipe.title}
            emojiSize="text-3xl"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-outfit font-bold text-sm leading-tight">{recipe.title}</h3>
            <ScoreBadge score={score} />
          </div>

          <div className="flex items-center gap-3 mt-1.5">
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Clock size={11} />
              {formatTime(recipe.prepTime + recipe.cookTime)}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{getDifficultyLabel(recipe.difficulty)}</span>
          </div>

          {missingIngredients.length > 0 && (
            <div className="mt-2">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Il manque :{' '}
                <span style={{ color: 'var(--orange)' }}>
                  {missingIngredients.slice(0, 3).map((m: any) => m.name).join(', ')}
                  {missingIngredients.length > 3 && ` +${missingIngredients.length - 3}`}
                </span>
              </p>
            </div>
          )}
        </div>

        <ChevronRight size={16} className="self-center shrink-0" style={{ color: 'var(--border)' }} />
      </div>
    </Link>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 80 ? 'badge-green' : score >= 50 ? 'badge-orange' : 'badge-gray';
  return <span className={cn('badge text-xs shrink-0', cls)}>{score}%</span>;
}
