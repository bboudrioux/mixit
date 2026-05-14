'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChefHat, Search, Archive, Clock, AlertTriangle } from 'lucide-react';
import { pantryApi, recipesApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatTime, getExpiryStatus, getExpiryLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { RecipeImage } from '@/components/ui/recipe-image';
import { fadeUp, stagger } from '@/lib/animations';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data: pantry } = useQuery({
    queryKey: ['pantry'],
    queryFn: pantryApi.list,
    enabled: !!user,
  });

  const { data: recipesData } = useQuery({
    queryKey: ['recipes', 'dashboard'],
    queryFn: () => recipesApi.list({ limit: 6 }),
  });

  const expiring = pantry?.filter(
    (i: any) => getExpiryStatus(i.expiresAt) === 'urgent' || getExpiryStatus(i.expiresAt) === 'soon',
  ) ?? [];

  return (
    <motion.div
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={stagger(0.1)}
    >
      {/* Header */}
      <motion.div variants={fadeUp} className="pt-2">
        <h1 className="font-outfit text-2xl font-bold">
          Bonjour{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Qu'est-ce qu'on cuisine aujourd'hui ?</p>
      </motion.div>

      {/* CTA principal */}
      <motion.div variants={fadeUp}>
        <Link href="/search" className="block">
          <div className="rounded-3xl p-6 text-white relative overflow-hidden" style={{ background: 'var(--green)' }}>
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/10 rounded-full" />
            <div className="absolute -right-2 -bottom-8 w-24 h-24 bg-white/10 rounded-full" />
            <div className="relative z-10">
              <ChefHat size={32} className="mb-3" />
              <h2 className="font-outfit text-xl font-bold">Trouver une recette</h2>
              <p className="text-white/80 text-sm mt-1">Saisissez vos ingrédients →</p>
            </div>
          </div>
        </Link>
      </motion.div>

      {/* Alertes péremption */}
      {expiring.length > 0 && (
        <motion.div variants={fadeUp} className="card p-4 border-l-4" style={{ borderLeftColor: 'var(--orange)' }}>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} style={{ color: 'var(--orange)' }} />
            <h3 className="font-outfit font-semibold text-sm">À cuisiner en priorité</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {expiring.slice(0, 4).map((item: any) => (
              <Link key={item.id} href="/search">
                <span
                  className={cn(
                    'badge text-xs',
                    getExpiryStatus(item.expiresAt) === 'urgent' ? 'badge-red' : 'badge-orange',
                  )}
                >
                  {item.ingredient.name}
                  <span className="ml-1 opacity-70">{getExpiryLabel(item.expiresAt)}</span>
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Raccourcis */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
        <Link href="/pantry" className="card p-4 flex items-center gap-3 hover:border-[var(--green)] transition-colors">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'var(--green-bg)' }}>
            <Archive size={18} style={{ color: 'var(--green)' }} />
          </div>
          <div>
            <p className="font-outfit font-semibold text-sm">Mon Pantry</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{pantry?.length ?? 0} ingrédients</p>
          </div>
        </Link>
        <Link href="/search" className="card p-4 flex items-center gap-3 hover:border-[var(--green)] transition-colors">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'var(--orange-bg)' }}>
            <Search size={18} style={{ color: 'var(--orange)' }} />
          </div>
          <div>
            <p className="font-outfit font-semibold text-sm">Recherche</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Par ingrédients</p>
          </div>
        </Link>
      </motion.div>

      {/* Recettes récentes */}
      {recipesData?.recipes?.length > 0 && (
        <motion.section variants={fadeUp}>
          <h2 className="font-outfit text-lg font-bold mb-3">Recettes populaires</h2>
          <div className="space-y-3">
            {recipesData.recipes.map((recipe: any) => (
              <Link key={recipe.id} href={`/recipe/${recipe.slug}`}>
                <div className="card p-4 flex gap-4 items-center hover:border-[var(--green)] transition-colors">
                  <div className="w-16 h-16 rounded-2xl shrink-0 overflow-hidden">
                    <RecipeImage
                      imageUrl={recipe.imageUrl}
                      mealType={recipe.mealType}
                      title={recipe.title}
                      emojiSize="text-2xl"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-outfit font-semibold text-sm truncate">{recipe.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <Clock size={12} />
                        {formatTime(recipe.prepTime + recipe.cookTime)}
                      </span>
                      <span className="badge-gray text-xs px-2 py-0.5 rounded-full">
                        {recipe.difficulty === 'EASY' ? 'Facile' : recipe.difficulty === 'MEDIUM' ? 'Moyen' : 'Élaboré'}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}
