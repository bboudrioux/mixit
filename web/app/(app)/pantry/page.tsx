'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Trash2, Calendar, Search, Archive, CheckCircle,
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { pantryApi, ingredientsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useToast } from '@/components/ui/toaster';
import { cn, getCategoryLabel, getExpiryStatus, getExpiryLabel } from '@/lib/utils';
import { fadeUp, stagger } from '@/lib/animations';

export default function PantryPage() {
  const { user } = useAuthStore();
  const { add: toast } = useToast();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['pantry'],
    queryFn: pantryApi.list,
    enabled: !!user,
  });

  const removeMutation = useMutation({
    mutationFn: (ingredientId: string) => pantryApi.remove(ingredientId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pantry'] });
      toast('Ingrédient retiré', 'info');
    },
  });

  const filtered = items.filter((item: any) =>
    item.ingredient.name.toLowerCase().includes(search.toLowerCase()),
  );

  const urgent = filtered.filter((i: any) => getExpiryStatus(i.expiresAt) === 'urgent');
  const soon   = filtered.filter((i: any) => getExpiryStatus(i.expiresAt) === 'soon');
  const ok     = filtered.filter((i: any) => getExpiryStatus(i.expiresAt) === 'ok' || !i.expiresAt);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
        <Archive size={48} style={{ color: 'var(--border)' }} />
        <p className="font-outfit font-bold text-lg">Connectez-vous</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Le pantry nécessite un compte Mixit</p>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-4"
      initial="hidden"
      animate="visible"
      variants={stagger(0.08)}
    >
      {/* Header */}
      <motion.div variants={fadeUp} className="flex items-center justify-between pt-2">
        <div>
          <h1 className="font-outfit text-2xl font-bold">Mon Pantry</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {items.length} ingrédient{items.length > 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary py-2 px-4 flex items-center gap-1.5 text-sm">
          <Plus size={16} /> Ajouter
        </button>
      </motion.div>

      {/* Barre de recherche */}
      {items.length > 5 && (
        <motion.div variants={fadeUp} className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-placeholder)' }} />
          <input
            className="input pl-10 text-sm"
            placeholder="Rechercher dans mon pantry…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </motion.div>
      )}

      {isLoading ? (
        <PantrySkeleton />
      ) : items.length === 0 ? (
        <EmptyPantry onAdd={() => setShowAdd(true)} />
      ) : (
        <motion.div variants={fadeUp} className="space-y-5">
          {urgent.length > 0 && (
            <PantryGroup label="🔴 À cuisiner aujourd'hui" items={urgent} onRemove={(id) => removeMutation.mutate(id)} />
          )}
          {soon.length > 0 && (
            <PantryGroup label="🟠 Expire bientôt" items={soon} onRemove={(id) => removeMutation.mutate(id)} />
          )}
          {ok.length > 0 && (
            <PantryGroup label="✅ En stock" items={ok} onRemove={(id) => removeMutation.mutate(id)} />
          )}
        </motion.div>
      )}

      <AddItemSheet open={showAdd} onClose={() => setShowAdd(false)} />
    </motion.div>
  );
}

function PantryGroup({ label, items, onRemove }: { label: string; items: any[]; onRemove: (id: string) => void }) {
  return (
    <section>
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <div className="rounded-3xl overflow-hidden border divide-y" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        {items.map((item) => (
          <PantryItemRow key={item.id} item={item} onRemove={onRemove} />
        ))}
      </div>
    </section>
  );
}

function PantryItemRow({ item, onRemove }: { item: any; onRemove: (id: string) => void }) {
  const status = getExpiryStatus(item.expiresAt);
  return (
    <div className="flex items-center px-4 py-3 gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
      <div
        className={cn('w-2 h-2 rounded-full shrink-0')}
        style={{
          background: status === 'urgent' ? '#EF4444' :
                      status === 'soon'   ? 'var(--orange)' :
                      status === 'ok'     ? 'var(--green)' : 'var(--border)',
        }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{item.ingredient.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.quantity && (
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {item.quantity} {item.unit || item.ingredient.defaultUnit}
            </span>
          )}
          {item.expiresAt && (
            <span className="text-xs" style={{
              color: status === 'urgent' ? '#EF4444' :
                     status === 'soon'   ? 'var(--orange)' : 'var(--text-muted)',
            }}>
              {getExpiryLabel(item.expiresAt)}
            </span>
          )}
        </div>
      </div>
      <button
        onClick={() => onRemove(item.ingredientId)}
        className="p-2 rounded-xl transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEF2F2'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = ''; }}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function AddItemSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const { add: toast } = useToast();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const { data: suggestions = [] } = useQuery({
    queryKey: ['ingredients', 'search', query],
    queryFn: () => ingredientsApi.search(query),
    enabled: query.length >= 2,
  });

  const mutation = useMutation({
    mutationFn: () =>
      pantryApi.upsert({
        ingredientId: selected.id,
        quantity: quantity ? parseFloat(quantity) : undefined,
        unit: unit || selected.defaultUnit,
        expiresAt: expiresAt || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pantry'] });
      toast(`${selected.name} ajouté au pantry`, 'success');
      setSelected(null); setQuery(''); setQuantity(''); setUnit(''); setExpiresAt('');
      onClose();
    },
  });

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Dialog.Content
          className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto rounded-t-3xl z-50 p-6 pb-10 animate-slide-up"
          style={{ background: 'var(--surface)', color: 'var(--text)' }}
        >
          <Dialog.Title className="font-outfit text-lg font-bold mb-5">Ajouter au pantry</Dialog.Title>

          {!selected ? (
            <div className="space-y-3">
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-placeholder)' }} />
                <input
                  className="input pl-10 text-sm"
                  placeholder="Rechercher un ingrédient…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
              {suggestions.length > 0 && (
                <div className="rounded-3xl overflow-hidden border divide-y max-h-56 overflow-y-auto"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  {suggestions.map((ing: any) => (
                    <button
                      key={ing.id}
                      onClick={() => { setSelected(ing); setUnit(ing.defaultUnit); }}
                      className="w-full flex justify-between items-center px-4 py-3 text-left transition-colors"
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
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-2xl border"
                style={{ background: 'var(--green-bg)', borderColor: 'var(--green-border)' }}>
                <CheckCircle size={18} style={{ color: 'var(--green)' }} />
                <span className="font-medium">{selected.name}</span>
                <button onClick={() => setSelected(null)} className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>Changer</button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1 block" style={{ color: 'var(--text-muted)' }}>Quantité</label>
                  <input className="input text-sm" type="number" placeholder="Ex : 500" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs mb-1 block" style={{ color: 'var(--text-muted)' }}>Unité</label>
                  <input className="input text-sm" placeholder={selected.defaultUnit} value={unit} onChange={(e) => setUnit(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="text-xs mb-1 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <Calendar size={12} /> Date de péremption (optionnel)
                </label>
                <input
                  className="input text-sm"
                  type="date"
                  value={expiresAt}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>

              <button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="btn-primary w-full">
                {mutation.isPending ? 'Ajout…' : 'Ajouter au pantry'}
              </button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EmptyPantry({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      <Archive size={52} style={{ color: 'var(--border)' }} />
      <div>
        <p className="font-outfit font-bold text-lg">Pantry vide</p>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Ajoutez vos ingrédients pour ne plus rien gaspiller
        </p>
      </div>
      <button onClick={onAdd} className="btn-primary flex items-center gap-2">
        <Plus size={16} /> Ajouter un ingrédient
      </button>
    </div>
  );
}

function PantrySkeleton() {
  return (
    <div className="space-y-2 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-16 rounded-2xl" style={{ background: 'var(--bg-muted)' }} />
      ))}
    </div>
  );
}
