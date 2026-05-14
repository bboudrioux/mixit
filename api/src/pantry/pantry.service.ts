import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class PantryService {
  constructor(private prisma: PrismaService) {}

  async getItems(userId: string) {
    return this.prisma.pantryItem.findMany({
      where: { userId },
      include: {
        ingredient: {
          select: { id: true, name: true, category: true, defaultUnit: true },
        },
      },
      orderBy: [
        { expiresAt: 'asc' },
        { addedAt: 'desc' },
      ],
    });
  }

  async upsertItem(
    userId: string,
    data: {
      ingredientId: string;
      quantity?: number;
      unit?: string;
      expiresAt?: Date | null;
    },
  ) {
    return this.prisma.pantryItem.upsert({
      where: { userId_ingredientId: { userId, ingredientId: data.ingredientId } },
      update: {
        quantity: data.quantity,
        unit: data.unit,
        expiresAt: data.expiresAt,
        notified: false, // reset l'alerte si mis à jour
      },
      create: { userId, ...data },
      include: {
        ingredient: { select: { id: true, name: true, category: true, defaultUnit: true } },
      },
    });
  }

  async removeItem(userId: string, ingredientId: string) {
    return this.prisma.pantryItem.deleteMany({
      where: { userId, ingredientId },
    });
  }

  async clearPantry(userId: string) {
    return this.prisma.pantryItem.deleteMany({ where: { userId } });
  }

  async decrementAfterCooking(userId: string, recipeId: string, servingsCooked: number) {
    // Récupère les ingrédients de la recette et leur quantité
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      include: { ingredients: true },
    });
    if (!recipe) return;

    const ratio = servingsCooked / recipe.servings;

    for (const ri of recipe.ingredients) {
      const pantryItem = await this.prisma.pantryItem.findUnique({
        where: { userId_ingredientId: { userId, ingredientId: ri.ingredientId } },
      });
      if (!pantryItem || pantryItem.quantity === null) continue;

      const newQty = pantryItem.quantity - ri.quantity * ratio;
      if (newQty <= 0) {
        await this.prisma.pantryItem.delete({ where: { id: pantryItem.id } });
      } else {
        await this.prisma.pantryItem.update({
          where: { id: pantryItem.id },
          data: { quantity: Math.round(newQty * 10) / 10 },
        });
      }
    }
  }

  async getExpiringSoon(userId: string, days = 3) {
    const limit = new Date();
    limit.setDate(limit.getDate() + days);

    return this.prisma.pantryItem.findMany({
      where: {
        userId,
        expiresAt: { lte: limit, gte: new Date() },
        notified: false,
      },
      include: {
        ingredient: { select: { id: true, name: true } },
      },
    });
  }
}
