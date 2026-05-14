'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  User, LogOut, ChevronRight, Bell, BellOff, Bookmark, Clock, Flame,
} from 'lucide-react';
import { usersApi, authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useToast } from '@/components/ui/toaster';
import { requestPushPermission, unsubscribePush } from '@/lib/push';
import Link from 'next/link';
import { fadeUp, stagger } from '@/lib/animations';

const DIETARY_OPTIONS = [
  { value: 'OMNIVORE',    label: 'Omnivore',    icon: '🥩' },
  { value: 'VEGETARIAN',  label: 'Végétarien',  icon: '🥗' },
  { value: 'VEGAN',       label: 'Vegan',       icon: '🌱' },
  { value: 'PESCETARIAN', label: 'Pescetarien', icon: '🐟' },
];

const ALLERGY_OPTIONS = [
  { value: 'GLUTEN',    label: 'Gluten' },
  { value: 'LACTOSE',   label: 'Lactose' },
  { value: 'NUTS',      label: 'Fruits à coque' },
  { value: 'EGGS',      label: 'Œufs' },
  { value: 'SHELLFISH', label: 'Crustacés' },
  { value: 'SOY',       label: 'Soja' },
  { value: 'FISH',      label: 'Poissons' },
  { value: 'PEANUTS',   label: 'Arachides' },
];

const CUISINE_OPTIONS = [
  'Française', 'Italienne', 'Asiatique', 'Mexicaine', 'Méditerranéenne',
  'Indienne', 'Japonaise', 'Américaine',
];

export default function ProfilePage() {
  const { user, clearAuth } = useAuthStore();
  const router = useRouter();
  const { add: toast } = useToast();
  const qc = useQueryClient();
  const [pushEnabled, setPushEnabled] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: usersApi.me,
    enabled: !!user,
  });

  const { data: savedRecipes } = useQuery({
    queryKey: ['saved-recipes'],
    queryFn: usersApi.savedRecipes,
    enabled: !!user,
  });

  const { data: history } = useQuery({
    queryKey: ['cooking-history'],
    queryFn: usersApi.cookingHistory,
    enabled: !!user,
  });

  const prefMutation = useMutation({
    mutationFn: (data: any) => usersApi.updatePreferences(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
      toast('Préférences mises à jour', 'success');
    },
  });

  const handleLogout = async () => {
    await authApi.logout();
    clearAuth();
    router.push('/login');
  };

  const handlePushToggle = async () => {
    if (pushEnabled) {
      await unsubscribePush();
      setPushEnabled(false);
      toast('Notifications désactivées', 'info');
    } else {
      const ok = await requestPushPermission();
      setPushEnabled(ok);
      toast(ok ? 'Notifications activées !' : 'Permission refusée', ok ? 'success' : 'error');
    }
  };

  const prefs = profile?.preferences;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
        <User size={48} style={{ color: 'var(--border)' }} />
        <p className="font-outfit font-bold text-lg">Non connecté</p>
        <Link href="/login" className="btn-primary">Se connecter</Link>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-5"
      initial="hidden"
      animate="visible"
      variants={stagger(0.08)}
    >
      {/* Header */}
      <motion.div variants={fadeUp} className="pt-2 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'var(--green-bg)' }}>
          <User size={24} style={{ color: 'var(--green)' }} />
        </div>
        <div>
          <h1 className="font-outfit text-xl font-bold">{profile?.name || 'Chef Mixit'}</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{profile?.email}</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
        <div className="card p-4 text-center">
          <p className="font-outfit text-2xl font-bold" style={{ color: 'var(--green)' }}>{history?.length ?? 0}</p>
          <p className="text-xs mt-0.5 flex items-center justify-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <Clock size={11} /> Recettes cuisinées
          </p>
        </div>
        <div className="card p-4 text-center">
          <p className="font-outfit text-2xl font-bold" style={{ color: 'var(--orange)' }}>{savedRecipes?.length ?? 0}</p>
          <p className="text-xs mt-0.5 flex items-center justify-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <Bookmark size={11} /> Recettes sauvegardées
          </p>
        </div>
      </motion.div>

      {/* Régime alimentaire */}
      <motion.section variants={fadeUp} className="card p-4 space-y-3">
        <h2 className="font-outfit font-bold text-sm">Régime alimentaire</h2>
        <div className="grid grid-cols-2 gap-2">
          {DIETARY_OPTIONS.map((opt) => {
            const active = prefs?.dietaryType === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => prefMutation.mutate({ dietaryType: opt.value })}
                className="flex items-center gap-2 p-3 rounded-2xl border text-sm font-medium transition-all"
                style={active
                  ? { background: 'var(--green)', color: 'white', borderColor: 'var(--green)' }
                  : { background: 'var(--surface)', color: 'var(--text-muted)', borderColor: 'var(--border)' }}
              >
                <span>{opt.icon}</span> {opt.label}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Allergies */}
      <motion.section variants={fadeUp} className="card p-4 space-y-3">
        <h2 className="font-outfit font-bold text-sm">Allergies & intolérances</h2>
        <div className="flex flex-wrap gap-2">
          {ALLERGY_OPTIONS.map((opt) => {
            const active = prefs?.allergies?.includes(opt.value as any);
            return (
              <button
                key={opt.value}
                onClick={() => {
                  const current = prefs?.allergies ?? [];
                  const next = active
                    ? current.filter((a: string) => a !== opt.value)
                    : [...current, opt.value];
                  prefMutation.mutate({ allergies: next });
                }}
                className={`badge text-xs transition-all ${active ? 'badge-red' : 'badge-gray'}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Niveau de piment */}
      <motion.section variants={fadeUp} className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-outfit font-bold text-sm flex items-center gap-1.5">
            <Flame size={15} style={{ color: 'var(--orange)' }} /> Niveau de piment
          </h2>
          <span className="text-sm font-outfit font-bold" style={{ color: 'var(--orange)' }}>
            {'🌶️'.repeat(prefs?.spiceLevel ?? 2)}
          </span>
        </div>
        <input
          type="range" min={0} max={5} step={1}
          value={prefs?.spiceLevel ?? 2}
          onChange={(e) => prefMutation.mutate({ spiceLevel: parseInt(e.target.value) })}
          className="w-full accent-[var(--orange)]"
        />
        <div className="flex justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>Doux</span><span>Très épicé</span>
        </div>
      </motion.section>

      {/* Cuisines préférées */}
      <motion.section variants={fadeUp} className="card p-4 space-y-3">
        <h2 className="font-outfit font-bold text-sm">Cuisines préférées</h2>
        <div className="flex flex-wrap gap-2">
          {CUISINE_OPTIONS.map((c) => {
            const val = c.toLowerCase();
            const active = prefs?.cuisines?.includes(val);
            return (
              <button
                key={c}
                onClick={() => {
                  const current = prefs?.cuisines ?? [];
                  const next = active ? current.filter((x: string) => x !== val) : [...current, val];
                  prefMutation.mutate({ cuisines: next });
                }}
                className={`badge text-xs transition-all ${active ? 'badge-green' : 'badge-gray'}`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Portions par défaut */}
      <motion.section variants={fadeUp} className="card p-4 flex items-center justify-between">
        <h2 className="font-outfit font-bold text-sm">Portions par défaut</h2>
        <div className="flex items-center gap-3">
          {[1, 2, 3, 4].map((n) => {
            const active = (prefs?.defaultServings ?? 2) === n;
            return (
              <button
                key={n}
                onClick={() => prefMutation.mutate({ defaultServings: n })}
                className="w-9 h-9 rounded-xl text-sm font-medium border transition-all"
                style={active
                  ? { background: 'var(--green)', color: 'white', borderColor: 'var(--green)' }
                  : { background: 'var(--surface)', color: 'var(--text-muted)', borderColor: 'var(--border)' }}
              >
                {n}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Notifications */}
      <motion.section variants={fadeUp} className="card p-4 flex items-center justify-between">
        <div>
          <h2 className="font-outfit font-bold text-sm">Alertes péremption</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Notifications push activées</p>
        </div>
        <button
          onClick={handlePushToggle}
          className="p-2.5 rounded-2xl transition-all"
          style={pushEnabled
            ? { background: 'var(--green-bg)', color: 'var(--green)' }
            : { background: 'var(--bg-muted)', color: 'var(--text-muted)' }}
        >
          {pushEnabled ? <Bell size={18} /> : <BellOff size={18} />}
        </button>
      </motion.section>

      {/* Recettes sauvegardées */}
      {savedRecipes?.length > 0 && (
        <motion.section variants={fadeUp} className="rounded-3xl overflow-hidden border divide-y"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <h2 className="font-outfit font-bold text-sm flex items-center gap-1.5">
              <Bookmark size={14} style={{ color: 'var(--orange)' }} /> Mes favoris
            </h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{savedRecipes.length}</span>
          </div>
          {savedRecipes.slice(0, 3).map((s: any) => (
            <Link key={s.id} href={`/recipe/${s.recipe.slug}`}>
              <div
                className="px-4 py-3 flex items-center justify-between transition-colors"
                style={{ borderColor: 'var(--border-subtle)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-subtle)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '')}
              >
                <p className="text-sm">{s.recipe.title}</p>
                <ChevronRight size={14} style={{ color: 'var(--border)' }} />
              </div>
            </Link>
          ))}
        </motion.section>
      )}

      {/* Déconnexion */}
      <motion.button
        variants={fadeUp}
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border text-sm font-medium transition-colors"
        style={{ borderColor: '#FECACA', color: '#F87171' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#FEF2F2')}
        onMouseLeave={(e) => (e.currentTarget.style.background = '')}
      >
        <LogOut size={16} /> Se déconnecter
      </motion.button>

      <motion.div variants={fadeUp} className="pb-4 text-center text-xs" style={{ color: 'var(--border)' }}>
        Mixit v1.0 — Mix it, Match it, Meal it.
      </motion.div>
    </motion.div>
  );
}
