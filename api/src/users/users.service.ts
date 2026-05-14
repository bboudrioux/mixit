import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Allergy, DietaryType, SkillLevel } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { preferences: true },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    const { passwordHash, ...result } = user as any;
    return result;
  }

  async updatePreferences(
    userId: string,
    data: {
      dietaryType?: DietaryType;
      allergies?: Allergy[];
      spiceLevel?: number;
      cuisines?: string[];
      skillLevel?: SkillLevel;
      defaultServings?: number;
      maxCookTime?: number | null;
      blacklisted?: string[];
    },
  ) {
    return this.prisma.userPreferences.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  async getSavedRecipes(userId: string) {
    return this.prisma.savedRecipe.findMany({
      where: { userId },
      include: {
        recipe: {
          select: {
            id: true,
            title: true,
            slug: true,
            imageUrl: true,
            prepTime: true,
            cookTime: true,
            difficulty: true,
            mealType: true,
            dietaryTags: true,
          },
        },
      },
      orderBy: { savedAt: 'desc' },
    });
  }

  async saveRecipe(userId: string, recipeId: string) {
    return this.prisma.savedRecipe.upsert({
      where: { userId_recipeId: { userId, recipeId } },
      update: {},
      create: { userId, recipeId },
    });
  }

  async unsaveRecipe(userId: string, recipeId: string) {
    return this.prisma.savedRecipe.deleteMany({ where: { userId, recipeId } });
  }

  async getCookingHistory(userId: string) {
    return this.prisma.cookingHistory.findMany({
      where: { userId },
      include: {
        recipe: {
          select: { id: true, title: true, slug: true, imageUrl: true },
        },
      },
      orderBy: { cookedAt: 'desc' },
      take: 50,
    });
  }

  async addCookingHistory(userId: string, recipeId: string) {
    return this.prisma.cookingHistory.create({ data: { userId, recipeId } });
  }
}
