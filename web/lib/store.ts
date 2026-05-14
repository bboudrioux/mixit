import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  defaultUnit: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
}

// ── Auth Store ────────────────────────────────────────────────────────────────

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', accessToken);
        }
        set({ user, accessToken });
      },
      clearAuth: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
        }
        set({ user: null, accessToken: null });
      },
    }),
    { name: 'mixit-auth', partialize: (s) => ({ user: s.user }) },
  ),
);

// ── Search Store ──────────────────────────────────────────────────────────────

interface SearchState {
  selectedIngredients: Ingredient[];
  addIngredient: (ingredient: Ingredient) => void;
  removeIngredient: (id: string) => void;
  clearIngredients: () => void;
  filters: {
    maxTime?: number;
    difficulty?: string;
    mealType?: string;
    servings: number;
    strict: boolean;
    dietaryTags: string[];
  };
  setFilter: (key: string, value: any) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS = {
  maxTime: undefined,
  difficulty: undefined,
  mealType: undefined,
  servings: 2,
  strict: false,
  dietaryTags: [],
};

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      selectedIngredients: [],
      filters: DEFAULT_FILTERS,
      addIngredient: (ingredient) =>
        set((s) => ({
          selectedIngredients: s.selectedIngredients.find((i) => i.id === ingredient.id)
            ? s.selectedIngredients
            : [...s.selectedIngredients, ingredient],
        })),
      removeIngredient: (id) =>
        set((s) => ({ selectedIngredients: s.selectedIngredients.filter((i) => i.id !== id) })),
      clearIngredients: () => set({ selectedIngredients: [] }),
      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),
    }),
    { name: 'mixit-search', partialize: (s) => ({ selectedIngredients: s.selectedIngredients }) },
  ),
);

// ── Pantry Store ──────────────────────────────────────────────────────────────

export interface PantryItem {
  id: string;
  ingredientId: string;
  ingredient: Ingredient;
  quantity?: number;
  unit?: string;
  expiresAt?: string;
  notified: boolean;
  addedAt: string;
}

interface PantryState {
  items: PantryItem[];
  setItems: (items: PantryItem[]) => void;
  upsertItem: (item: PantryItem) => void;
  removeItem: (ingredientId: string) => void;
}

export const usePantryStore = create<PantryState>()((set) => ({
  items: [],
  setItems: (items) => set({ items }),
  upsertItem: (item) =>
    set((s) => {
      const idx = s.items.findIndex((i) => i.ingredientId === item.ingredientId);
      if (idx >= 0) {
        const updated = [...s.items];
        updated[idx] = item;
        return { items: updated };
      }
      return { items: [...s.items, item] };
    }),
  removeItem: (ingredientId) =>
    set((s) => ({ items: s.items.filter((i) => i.ingredientId !== ingredientId) })),
}));
