import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class IngredientsService {
  constructor(private prisma: PrismaService) {}

  async search(query: string, limit = 10) {
    if (!query || query.trim().length < 2) return [];

    // Recherche PostgreSQL avec ILIKE sur nom et aliases
    const q = query.trim().toLowerCase();

    return this.prisma.ingredient.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { aliases: { has: q } },
        ],
      },
      take: limit,
      select: {
        id: true,
        name: true,
        category: true,
        defaultUnit: true,
        aliases: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findByCategory(category?: string) {
    return this.prisma.ingredient.findMany({
      where: category ? { category: category as any } : undefined,
      select: {
        id: true,
        name: true,
        category: true,
        defaultUnit: true,
        seasons: true,
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async findByIds(ids: string[]) {
    return this.prisma.ingredient.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, category: true, defaultUnit: true },
    });
  }

  async getSuggestions(selectedIds: string[], limit = 5) {
    if (!selectedIds.length) return [];

    // Trouver les ingrédients qui co-apparaissent souvent avec les ingrédients sélectionnés
    const coOccurrences = await this.prisma.$queryRaw<{ ingredientId: string; count: bigint }[]>`
      SELECT ri2."ingredientId", COUNT(*) as count
      FROM "RecipeIngredient" ri1
      JOIN "RecipeIngredient" ri2
        ON ri1."recipeId" = ri2."recipeId"
        AND ri2."ingredientId" != ri1."ingredientId"
      WHERE ri1."ingredientId" = ANY(${selectedIds}::text[])
        AND ri2."ingredientId" != ALL(${selectedIds}::text[])
      GROUP BY ri2."ingredientId"
      ORDER BY count DESC
      LIMIT ${limit}
    `;

    if (!coOccurrences.length) return [];

    const suggestionIds = coOccurrences.map((r) => r.ingredientId);
    return this.findByIds(suggestionIds);
  }
}
