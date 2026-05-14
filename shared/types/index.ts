// shared/types/index.ts
// Types partagés entre l'API et le web

export type Role = 'USER' | 'ADMIN';
export type DietaryType = 'OMNIVORE' | 'VEGETARIAN' | 'VEGAN' | 'PESCETARIAN';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' | 'DESSERT';
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'CHEF';
export type RecipeStatus = 'PUBLISHED' | 'DRAFT';
export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
export type IngredientCategory =
  | 'VEGETABLES' | 'FRUITS' | 'MEAT' | 'FISH' | 'SEAFOOD'
  | 'DAIRY' | 'EGGS' | 'GRAINS' | 'LEGUMES' | 'HERBS'
  | 'SPICES' | 'CONDIMENTS' | 'FATS' | 'OTHERS';
export type Allergy =
  | 'GLUTEN' | 'LACTOSE' | 'NUTS' | 'EGGS' | 'SHELLFISH'
  | 'SOY' | 'FISH' | 'SESAME' | 'PEANUTS';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role: Role;
  createdAt: string;
}

export interface UserPreferences {
  dietaryType: DietaryType;
  allergies: Allergy[];
  spiceLevel: number;
  cuisines: string[];
  skillLevel: SkillLevel;
  defaultServings: number;
  maxCookTime?: number;
  blacklisted: string[];
}

export interface Ingredient {
  id: string;
  name: string;
  aliases: string[];
  category: IngredientCategory;
  defaultUnit: string;
  caloriesPer100g?: number;
  proteinPer100g?: number;
  carbsPer100g?: number;
  fatPer100g?: number;
  seasons: Season[];
}

export interface PantryItem {
  id: string;
  ingredientId: string;
  ingredient: Pick<Ingredient, 'id' | 'name' | 'category' | 'defaultUnit'>;
  quantity?: number;
  unit?: string;
  expiresAt?: string;
  notified: boolean;
  addedAt: string;
}

export interface RecipeIngredient {
  id: string;
  ingredientId: string;
  ingredient: Ingredient;
  quantity: number;
  unit: string;
  isOptional: boolean;
  importance: number;
  note?: string;
}

export interface RecipeStep {
  id: string;
  order: number;
  instruction: string;
  duration?: number;
  tip?: string;
}

export interface Recipe {
  id: string;
  title: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  difficulty: Difficulty;
  dietaryTags: string[];
  cuisineType?: string;
  mealType: MealType;
  seasons: Season[];
  caloriesPerServing?: number;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  averageRating?: number;
  viewCount: number;
  status: RecipeStatus;
}

export interface MatchResult {
  recipe: Recipe;
  score: number;
  missingIngredients: { name: string; importance: number }[];
  availableCount: number;
  totalCount: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
