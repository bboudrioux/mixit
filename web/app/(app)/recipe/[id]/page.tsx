'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Clock, ChefHat, Users, Bookmark, BookmarkCheck, Star,
  ChevronLeft, Play, Check, AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { recipesApi, usersApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatTime, getDifficultyLabel } from '@/lib/utils';
import { useToast } from '@/components/ui/toaster';
import { RecipeImage } from '@/components/ui/recipe-image';
import { fadeUp, stagger } from '@/lib/animations';
import { useState } from 'react';

export default function RecipePage() {
  const { id: slug } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuthStore();
  const { add: toast } = useToast();
  const qc = useQueryClient();
  const [servings, setServings] = useState<number | null>(null);
  const [showRating, setShowRating] = useState(false);
  const [ratingScore, setRatingScore] = useState(0);
  const [ratingComment, setRatingComment] = useState('');

  const { data: recipe, isLoading } = useQuery({
    queryKey: ['recipe', slug, servings],
    queryFn: () => recipesApi.one(slug, servings ?? undefined),
    enabled: !!slug,
  });

  const { data: saved } = useQuery({
    queryKey: ['saved-recipes'],
    queryFn: usersApi.savedRecipes,
    enabled: !!user,
  });

  const isSaved = saved?.some((s: any) => s.recipeId === recipe?.id);

  const saveMutation = useMutation({
    mutationFn: () => isSaved ? usersApi.unsaveRecipe(recipe.id) : usersApi.saveRecipe(recipe.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['saved-recipes'] });
      toast(isSaved ? 'Recette retirée des favoris' : 'Recette sauvegardée !', 'success');
    },
  });

  const rateMutation = useMutation({
    mutationFn: () => recipesApi.rate(recipe.id, ratingScore, ratingComment),
    onSuccess: () => {
      toast('Note enregistrée, merci !', 'success');
      setShowRating(false);
      qc.invalidateQueries({ queryKey: ['recipe', slug] });
    },
  });

  if (isLoading) return <RecipeSkeleton />;
  if (!recipe) return <div className="p-4 text-center">Recette introuvable</div>;

  const currentServings = servings ?? recipe.servings;

  return (
    <motion.div
      className="space-y-0 -mx-4"
      initial="hidden"
      animate="visible"
      variants={stagger(0.08)}
    >
      {/* Image hero */}
      <div className="relative h-64 overflow-hidden" style={{ background: 'var(--bg-muted)' }}>
        <RecipeImage
          imageUrl={recipe.imageUrl}
          mealType={recipe.mealType}
          title={recipe.title}
          emojiSize="text-7xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 w-10 h-10 bg-white/90 rounded-2xl flex items-center justify-center backdrop-blur-sm"
        >
          <ChevronLeft size={20} />
        </button>

        {user && (
          <button
            onClick={() => saveMutation.mutate()}
            className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-2xl flex items-center justify-center backdrop-blur-sm"
          >
            {isSaved
              ? <BookmarkCheck size={20} className="text-brand-green" />
              : <Bookmark size={20} />}
          </button>
        )}
      </div>

      <div className="px-4 space-y-5 pt-4">
        {/* Titre + meta */}
        <motion.div variants={fadeUp}>
          <h1 className="font-outfit text-2xl font-bold leading-tight">{recipe.title}</h1>
          {recipe.description && <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{recipe.description}</p>}

          <div className="flex flex-wrap gap-3 mt-3">
            <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
              <Clock size={15} style={{ color: 'var(--green)' }} />
              {formatTime(recipe.prepTime + recipe.cookTime)}
            </span>
            <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
              <ChefHat size={15} style={{ color: 'var(--green)' }} />
              {getDifficultyLabel(recipe.difficulty)}
            </span>
            <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
              <Star size={15} style={{ color: 'var(--orange)' }} />
              {recipe.averageRating ? `${recipe.averageRating}/5 (${recipe._count?.ratings})` : 'Pas encore noté'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {recipe.dietaryTags?.map((tag: string) => (
              <span key={tag} className="badge-green text-xs">{tag}</span>
            ))}
          </div>
        </motion.div>

        {/* Portions */}
        <motion.div variants={fadeUp} className="card p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={18} style={{ color: 'var(--green)' }} />
            <span className="font-medium text-sm">Portions</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setServings(Math.max(1, currentServings - 1))}
              className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-lg hover:opacity-80 transition-opacity"
              style={{ background: 'var(--bg-muted)', color: 'var(--text)' }}
            >−</button>
            <span className="w-8 text-center font-outfit font-bold text-lg">{currentServings}</span>
            <button
              onClick={() => setServings(currentServings + 1)}
              className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-lg hover:opacity-80 transition-opacity"
              style={{ background: 'var(--bg-muted)', color: 'var(--text)' }}
            >+</button>
          </div>
        </motion.div>

        {/* Ingrédients */}
        <motion.section variants={fadeUp}>
          <h2 className="font-outfit font-bold text-lg mb-3">Ingrédients</h2>
          <div className="rounded-3xl overflow-hidden border divide-y"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            {recipe.ingredients?.map((ri: any) => (
              <div key={ri.id} className="flex items-center justify-between px-4 py-3"
                style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2">
                  {ri.isOptional && (
                    <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>(opt.)</span>
                  )}
                  <span className="text-sm">{ri.ingredient.name}</span>
                  {ri.note && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>— {ri.note}</span>}
                </div>
                <span className="text-sm font-medium" style={{ color: 'var(--green)' }}>
                  {ri.quantity} {ri.unit}
                </span>
              </div>
            ))}
          </div>

          {recipe.ingredients?.some((ri: any) => ri.ingredient.substitutes?.length > 0) && (
            <div className="mt-3 p-3 rounded-2xl border" style={{ background: 'var(--orange-bg)', borderColor: 'var(--orange-border)' }}>
              <p className="text-xs font-semibold mb-1.5 flex items-center gap-1" style={{ color: 'var(--orange)' }}>
                <AlertCircle size={13} /> Substitutions possibles
              </p>
              {recipe.ingredients
                .filter((ri: any) => ri.ingredient.substitutes?.length > 0)
                .slice(0, 3)
                .map((ri: any) => (
                  <p key={ri.id} className="text-xs" style={{ color: 'var(--orange)' }}>
                    <strong>{ri.ingredient.name}</strong> → {ri.ingredient.substitutes[0].to.name}
                    {ri.ingredient.substitutes[0].note && ` (${ri.ingredient.substitutes[0].note})`}
                  </p>
                ))}
            </div>
          )}
        </motion.section>

        {/* Valeurs nutritionnelles */}
        {recipe.caloriesPerServing && (
          <motion.section variants={fadeUp} className="card p-4">
            <h2 className="font-outfit font-bold text-sm mb-3">Valeurs nutritionnelles / portion</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xl font-outfit font-bold" style={{ color: 'var(--orange)' }}>{recipe.caloriesPerServing}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>kcal</p>
              </div>
            </div>
          </motion.section>
        )}

        {/* Étapes */}
        <motion.section variants={fadeUp} className="pb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-outfit font-bold text-lg">Étapes</h2>
            <Link href={`/cook/${slug}`}>
              <button className="btn-orange flex items-center gap-2 py-2 px-4 text-sm">
                <Play size={14} /> Mode cuisine
              </button>
            </Link>
          </div>
          <div className="space-y-3">
            {recipe.steps?.map((step: any, idx: number) => (
              <StepCard key={step.id} step={step} index={idx + 1} />
            ))}
          </div>
        </motion.section>

        {/* Rating */}
        {user && (
          <motion.section variants={fadeUp} className="card p-4 mb-4">
            {!showRating ? (
              <button onClick={() => setShowRating(true)} className="w-full flex items-center justify-center gap-2 font-semibold text-sm" style={{ color: 'var(--green)' }}>
                <Star size={16} /> Noter cette recette
              </button>
            ) : (
              <div className="space-y-3">
                <p className="font-outfit font-semibold text-sm text-center">Votre note</p>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setRatingScore(n)}>
                      <Star
                        size={28}
                        className={n <= ratingScore ? 'fill-current' : ''}
                        style={{ color: n <= ratingScore ? 'var(--orange)' : 'var(--border)' }}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  className="input text-sm resize-none"
                  rows={2}
                  placeholder="Un commentaire ? (optionnel)"
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                />
                <div className="flex gap-2">
                  <button onClick={() => setShowRating(false)} className="btn-secondary flex-1 py-2 text-sm">Annuler</button>
                  <button
                    onClick={() => rateMutation.mutate()}
                    disabled={ratingScore === 0 || rateMutation.isPending}
                    className="btn-primary flex-1 py-2 text-sm"
                  >
                    Envoyer
                  </button>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </div>
    </motion.div>
  );
}

function StepCard({ step, index }: { step: any; index: number }) {
  const [done, setDone] = useState(false);
  return (
    <div className={`card p-4 flex gap-3 transition-opacity ${done ? 'opacity-50' : ''}`}>
      <button
        onClick={() => setDone(!done)}
        className="w-8 h-8 rounded-2xl shrink-0 flex items-center justify-center font-outfit font-bold text-sm transition-all"
        style={done
          ? { background: 'var(--green)', color: 'white' }
          : { background: 'var(--bg-muted)', color: 'var(--text-muted)' }}
      >
        {done ? <Check size={14} /> : index}
      </button>
      <div className="flex-1">
        <p className="text-sm leading-relaxed">{step.instruction}</p>
        {step.tip && (
          <p className="text-xs mt-1.5 italic" style={{ color: 'var(--orange)' }}>💡 {step.tip}</p>
        )}
        {step.duration && (
          <span className="inline-flex items-center gap-1 mt-2 text-xs px-2 py-1 rounded-xl"
            style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}>
            <Clock size={11} /> {formatTime(Math.ceil(step.duration / 60))}
          </span>
        )}
      </div>
    </div>
  );
}

function RecipeSkeleton() {
  return (
    <div className="animate-pulse space-y-4 -mx-4">
      <div className="h-64" style={{ background: 'var(--bg-muted)' }} />
      <div className="px-4 space-y-3">
        <div className="h-7 rounded-2xl w-3/4" style={{ background: 'var(--bg-muted)' }} />
        <div className="h-4 rounded-2xl w-1/2" style={{ background: 'var(--bg-subtle)' }} />
        <div className="h-32 rounded-3xl" style={{ background: 'var(--bg-subtle)' }} />
        <div className="h-48 rounded-3xl" style={{ background: 'var(--bg-subtle)' }} />
      </div>
    </div>
  );
}
