import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class RecipesService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    mealType?: string;
    difficulty?: string;
    search?: string;
  }) {
    const { page = 1, limit = 20, mealType, difficulty, search } = params;
    const skip = (page - 1) * limit;

    const where: any = { status: 'PUBLISHED' };
    if (mealType) where.mealType = mealType;
    if (difficulty) where.difficulty = difficulty;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [recipes, total] = await Promise.all([
      this.prisma.recipe.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true, title: true, slug: true, imageUrl: true,
          prepTime: true, cookTime: true, difficulty: true,
          mealType: true, dietaryTags: true, cuisineType: true,
          caloriesPerServing: true, servings: true,
          _count: { select: { ratings: true } },
        },
        orderBy: { viewCount: 'desc' },
      }),
      this.prisma.recipe.count({ where }),
    ]);

    return { recipes, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findOne(slug: string, requestedServings?: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { slug },
      include: {
        ingredients: {
          include: {
            ingredient: {
              select: {
                id: true, name: true, category: true, defaultUnit: true,
                caloriesPer100g: true, proteinPer100g: true, carbsPer100g: true, fatPer100g: true,
                substitutes: { include: { to: { select: { id: true, name: true } } } },
              },
            },
          },
          orderBy: { importance: 'desc' },
        },
        steps: { orderBy: { order: 'asc' } },
        ratings: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: { select: { ratings: true, savedBy: true } },
      },
    });

    if (!recipe) throw new NotFoundException('Recette introuvable');

    // Incrémenter le compteur de vues
    await this.prisma.recipe.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });

    // Ajuster les quantités selon les portions demandées
    if (requestedServings && requestedServings !== recipe.servings) {
      const ratio = requestedServings / recipe.servings;
      return {
        ...recipe,
        servings: requestedServings,
        ingredients: recipe.ingredients.map((ri) => ({
          ...ri,
          quantity: Math.round(ri.quantity * ratio * 10) / 10,
        })),
        averageRating: this.calcAvgRating(recipe.ratings),
      };
    }

    return { ...recipe, averageRating: this.calcAvgRating(recipe.ratings) };
  }

  async rateRecipe(userId: string, recipeId: string, score: number, comment?: string) {
    return this.prisma.rating.upsert({
      where: { userId_recipeId: { userId, recipeId } },
      update: { score, comment },
      create: { userId, recipeId, score, comment },
    });
  }

  private calcAvgRating(ratings: any[]): number | null {
    if (!ratings.length) return null;
    return Math.round((ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length) * 10) / 10;
  }
}
