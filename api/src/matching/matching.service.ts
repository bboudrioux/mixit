import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Difficulty, MealType, UserPreferences } from '@prisma/client';

export interface MatchingFilters {
  maxTime?: number; // minutes totales
  difficulty?: Difficulty;
  mealType?: MealType;
  servings?: number;
  strict?: boolean; // true = pas d'ingrédients manquants tolérés
  dietaryTags?: string[];
}

export interface MatchResult {
  recipe: any;
  score: number;          // 0-100
  missingIngredients: { name: string; importance: number }[];
  availableCount: number;
  totalCount: number;
}

// Ingrédients de base toujours considérés comme disponibles en mode flexible
const BASE_PANTRY = ['sel', 'poivre', 'huile', 'eau', 'sucre'];

@Injectable()
export class MatchingService {
  constructor(private prisma: PrismaService) {}

  async match(
    ingredientIds: string[],
    filters: MatchingFilters = {},
    userId?: string,
  ): Promise<MatchResult[]> {
    const { maxTime, difficulty, mealType, strict = false, dietaryTags = [] } = filters;

    // Récupérer les préférences utilisateur si connecté
    let userPrefs: UserPreferences | null = null;
    let recentlyCooked: string[] = [];

    if (userId) {
      userPrefs = await this.prisma.userPreferences.findUnique({
        where: { userId },
      });

      const history = await this.prisma.cookingHistory.findMany({
        where: { userId },
        orderBy: { cookedAt: 'desc' },
        take: 10,
        select: { recipeId: true },
      });
      recentlyCooked = history.map((h) => h.recipeId);
    }

    // Construire le filtre Prisma
    const where: any = { status: 'PUBLISHED' };
    if (difficulty) where.difficulty = difficulty;
    if (mealType) where.mealType = mealType;
    // maxTime (prepTime + cookTime) est filtré en mémoire car Prisma ne supporte pas l'arithmétique dans where

    // Exclure les allergies utilisateur
    if (userPrefs?.allergies?.length) {
      const allergyTags = userPrefs.allergies.map((a) => a.toLowerCase());
      where.NOT = { dietaryTags: { hasSome: allergyTags } };
    }

    // Filtrer par tags diététiques
    if (dietaryTags.length) {
      where.dietaryTags = { hasSome: dietaryTags };
    }

    // Récupérer toutes les recettes avec leurs ingrédients
    const recipes = await this.prisma.recipe.findMany({
      where,
      include: {
        ingredients: {
          include: { ingredient: { select: { id: true, name: true } } },
        },
      },
    });

    // Scorer chaque recette
    const results: MatchResult[] = [];

    for (const recipe of recipes) {
      if (maxTime && recipe.prepTime + recipe.cookTime > maxTime) continue;

      const score = this.scoreRecipe(
        recipe,
        ingredientIds,
        { userPrefs, recentlyCooked, strict },
      );

      if (score === null) continue; // Recette exclue (strict mode)

      const { finalScore, missing, available, total } = score;
      results.push({
        recipe: this.formatRecipe(recipe, filters.servings),
        score: Math.round(finalScore),
        missingIngredients: missing,
        availableCount: available,
        totalCount: total,
      });
    }

    // Trier par score décroissant
    return results
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 50);
  }

  private scoreRecipe(
    recipe: any,
    ingredientIds: string[],
    ctx: { userPrefs: any; recentlyCooked: string[]; strict: boolean },
  ) {
    const { userPrefs, recentlyCooked, strict } = ctx;
    const reqIngredients = recipe.ingredients.filter((ri) => !ri.isOptional);
    const total = reqIngredients.length;

    if (total === 0) return null;

    // Ingrédients blacklistés
    if (userPrefs?.blacklisted?.length) {
      const hasBlacklisted = recipe.ingredients.some((ri) =>
        userPrefs.blacklisted.includes(ri.ingredientId),
      );
      if (hasBlacklisted) return null;
    }

    let coverageScore = 0;
    let penaltyTotal = 0;
    let available = 0;
    const missing: { name: string; importance: number }[] = [];

    for (const ri of reqIngredients) {
      const isFlexibleBase = !strict && BASE_PANTRY.some((b) =>
        ri.ingredient.name.toLowerCase().includes(b),
      );
      const has = ingredientIds.includes(ri.ingredientId) || isFlexibleBase;

      if (has) {
        available++;
        coverageScore += ri.importance;
      } else {
        penaltyTotal += ri.importance;
        missing.push({ name: ri.ingredient.name, importance: ri.importance });
      }
    }

    // En mode strict, exclure si un ingrédient important manque
    if (strict && missing.some((m) => m.importance >= 3)) return null;

    const maxScore = reqIngredients.reduce((sum, ri) => sum + ri.importance, 0);
    let finalScore = (coverageScore / maxScore) * 80;

    // Bonus affinité profil
    if (userPrefs) {
      if (userPrefs.cuisines?.includes(recipe.cuisineType)) finalScore += 5;
      if (recipe.difficulty === 'EASY' && userPrefs.skillLevel === 'BEGINNER') finalScore += 3;
      if (recipe.difficulty === 'HARD' && userPrefs.skillLevel === 'CHEF') finalScore += 3;
    }

    // Pénalité historique récent
    if (recentlyCooked.includes(recipe.id)) finalScore -= 10;

    // Bonus saisonnalité
    const currentSeason = this.getCurrentSeason();
    if (recipe.seasons?.includes(currentSeason)) finalScore += 5;

    return {
      finalScore: Math.max(0, Math.min(100, finalScore)),
      missing,
      available,
      total,
    };
  }

  private formatRecipe(recipe: any, requestedServings?: number) {
    const ratio = requestedServings ? requestedServings / recipe.servings : 1;

    return {
      id: recipe.id,
      title: recipe.title,
      slug: recipe.slug,
      description: recipe.description,
      imageUrl: recipe.imageUrl,
      servings: requestedServings || recipe.servings,
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      totalTime: recipe.prepTime + recipe.cookTime,
      difficulty: recipe.difficulty,
      dietaryTags: recipe.dietaryTags,
      cuisineType: recipe.cuisineType,
      mealType: recipe.mealType,
      caloriesPerServing: recipe.caloriesPerServing,
      ingredients: recipe.ingredients.map((ri) => ({
        ...ri,
        quantity: Math.round(ri.quantity * ratio * 10) / 10,
      })),
    };
  }

  private getCurrentSeason(): string {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return 'SPRING';
    if (month >= 6 && month <= 8) return 'SUMMER';
    if (month >= 9 && month <= 11) return 'AUTUMN';
    return 'WINTER';
  }
}
