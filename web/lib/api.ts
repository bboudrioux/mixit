import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Intercepteur : refresh token auto ────────────────────────────────────────
let isRefreshing = false;
let queue: Array<{ resolve: (v: any) => void; reject: (e: any) => void }> = [];

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('access_token')
    : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => queue.push({ resolve, reject }))
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
          });
      }
      original._retry = true;
      isRefreshing = true;
      try {
        const { data } = await api.post('/auth/refresh');
        localStorage.setItem('access_token', data.accessToken);
        queue.forEach(({ resolve }) => resolve(data.accessToken));
        queue = [];
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        queue.forEach(({ reject }) => reject(err));
        queue = [];
        localStorage.removeItem('access_token');
        window.location.href = '/login';
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(err);
  },
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; name: string; password: string }) =>
    api.post('/auth/register', data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

// ── Ingredients ───────────────────────────────────────────────────────────────
export const ingredientsApi = {
  search: (q: string) =>
    api.get('/ingredients/search', { params: { q } }).then((r) => r.data),
  byCategory: (category?: string) =>
    api.get('/ingredients/categories', { params: { category } }).then((r) => r.data),
  suggestions: (ids: string[]) =>
    api.post('/ingredients/suggestions', { ids }).then((r) => r.data),
};

// ── Matching ──────────────────────────────────────────────────────────────────
export const matchingApi = {
  match: (payload: {
    ingredientIds: string[];
    maxTime?: number;
    difficulty?: string;
    mealType?: string;
    servings?: number;
    strict?: boolean;
    dietaryTags?: string[];
  }) => api.post('/matching', payload).then((r) => r.data),
};

// ── Recipes ───────────────────────────────────────────────────────────────────
export const recipesApi = {
  list: (params?: { page?: number; limit?: number; mealType?: string; difficulty?: string; search?: string }) =>
    api.get('/recipes', { params }).then((r) => r.data),
  one: (slug: string, servings?: number) =>
    api.get(`/recipes/${slug}`, { params: { servings } }).then((r) => r.data),
  rate: (id: string, score: number, comment?: string) =>
    api.post(`/recipes/${id}/rate`, { score, comment }).then((r) => r.data),
};

// ── Pantry ────────────────────────────────────────────────────────────────────
export const pantryApi = {
  list: () => api.get('/pantry').then((r) => r.data),
  upsert: (item: { ingredientId: string; quantity?: number; unit?: string; expiresAt?: string }) =>
    api.post('/pantry/items', item).then((r) => r.data),
  remove: (ingredientId: string) =>
    api.delete(`/pantry/items/${ingredientId}`).then((r) => r.data),
  decrement: (recipeId: string, servingsCooked: number) =>
    api.post('/pantry/decrement', { recipeId, servingsCooked }).then((r) => r.data),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  me: () => api.get('/users/me').then((r) => r.data),
  updatePreferences: (data: any) => api.put('/users/me/preferences', data).then((r) => r.data),
  savedRecipes: () => api.get('/users/me/saved-recipes').then((r) => r.data),
  saveRecipe: (recipeId: string) => api.post(`/users/me/saved-recipes/${recipeId}`).then((r) => r.data),
  unsaveRecipe: (recipeId: string) => api.delete(`/users/me/saved-recipes/${recipeId}`).then((r) => r.data),
  cookingHistory: () => api.get('/users/me/cooking-history').then((r) => r.data),
  addHistory: (recipeId: string) => api.post(`/users/me/cooking-history/${recipeId}`).then((r) => r.data),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsApi = {
  subscribe: (sub: { endpoint: string; p256dh: string; auth: string }) =>
    api.post('/notifications/subscribe', sub).then((r) => r.data),
  unsubscribe: (endpoint: string) =>
    api.delete('/notifications/unsubscribe', { data: { endpoint } }).then((r) => r.data),
};

export default api;
