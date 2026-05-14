import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h${m.toString().padStart(2, '0')}` : `${h}h`;
}

export function getDifficultyLabel(d: string): string {
  return { EASY: 'Facile', MEDIUM: 'Moyen', HARD: 'Élaboré' }[d] ?? d;
}

export function getMealTypeLabel(m: string): string {
  return {
    BREAKFAST: 'Petit-déjeuner',
    LUNCH: 'Déjeuner',
    DINNER: 'Dîner',
    SNACK: 'Snack',
    DESSERT: 'Dessert',
  }[m] ?? m;
}

export function getCategoryLabel(c: string): string {
  const labels: Record<string, string> = {
    VEGETABLES: 'Légumes', FRUITS: 'Fruits', MEAT: 'Viandes',
    FISH: 'Poissons', SEAFOOD: 'Fruits de mer', DAIRY: 'Produits laitiers',
    EGGS: 'Œufs', GRAINS: 'Féculents', LEGUMES: 'Légumineuses',
    HERBS: 'Herbes', SPICES: 'Épices', CONDIMENTS: 'Condiments',
    FATS: 'Matières grasses', OTHERS: 'Autres',
  };
  return labels[c] ?? c;
}

export function getExpiryStatus(expiresAt?: string | null): 'ok' | 'soon' | 'urgent' | null {
  if (!expiresAt) return null;
  const days = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000);
  if (days <= 1) return 'urgent';
  if (days <= 3) return 'soon';
  return 'ok';
}

export function getExpiryLabel(expiresAt?: string | null): string {
  if (!expiresAt) return '';
  const days = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000);
  if (days < 0) return 'Périmé';
  if (days === 0) return 'Expire aujourd\'hui';
  if (days === 1) return 'Expire demain';
  return `Expire dans ${days} jours`;
}
