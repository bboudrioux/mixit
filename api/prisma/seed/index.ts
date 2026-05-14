import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ingredients } from './ingredients';
import { recipesChina } from './recipes-china';
import { recipesFrance } from './recipes-france';
import { recipesIndia } from './recipes-india';
import { recipesItaly } from './recipes-italy';
import { recipesJapan } from './recipes-japan';
import { recipesPhilippines } from './recipes-philippines';
import { recipesSpain } from './recipes-spain';

const recipes = [
  ...recipesChina,
  ...recipesFrance,
  ...recipesIndia,
  ...recipesItaly,
  ...recipesJapan,
  ...recipesPhilippines,
  ...recipesSpain,
];

interface SeedRecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  importance?: number;
  isOptional?: boolean;
  note?: string;
}

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Démarrage du seed...');

  // ─── Ingrédients ──────────────────────────────────────────────────────────
  console.log('📦 Seed des ingrédients...');
  for (const ingredient of ingredients) {
    await prisma.ingredient.upsert({
      where: { name: ingredient.name },
      update: ingredient,
      create: ingredient,
    });
  }
  console.log(`✅ ${ingredients.length} ingrédients seedés`);

  // ─── Recettes ─────────────────────────────────────────────────────────────
  console.log('🍳 Seed des recettes...');
  for (const recipe of recipes) {
    const { ingredients: recipeIngredients, steps, ...recipeData } = recipe;
    const typedIngredients = recipeIngredients as SeedRecipeIngredient[];

    const existing = await prisma.recipe.findUnique({ where: { slug: recipeData.slug } });
    if (existing) {
      console.log(`  ⏩ ${recipeData.title} déjà présent, skip`);
      continue;
    }

    // Résoudre les IDs des ingrédients
    const ingredientConnections: Array<{
      ingredientId: string;
      quantity: number;
      unit: string;
      isOptional: boolean;
      importance: number;
      note: string | null;
    }> = [];
    for (const ri of typedIngredients) {
      const ingredient = await prisma.ingredient.findUnique({ where: { name: ri.name } });
      if (!ingredient) {
        console.warn(`  ⚠️  Ingrédient introuvable: ${ri.name}`);
        continue;
      }
      ingredientConnections.push({
        ingredientId: ingredient.id,
        quantity: ri.quantity,
        unit: ri.unit,
        isOptional: ri.isOptional ?? false,
        importance: ri.importance ?? 3,
        note: ri.note ?? null,
      });
    }

    await prisma.recipe.create({
      data: {
        ...recipeData,
        ingredients: {
          create: ingredientConnections,
        },
        steps: {
          create: steps.map((s) => ({
            order: s.order,
            instruction: s.instruction,
            duration: s.duration ?? null,
            tip: s.tip ?? null,
          })),
        },
      },
    });

    console.log(`  ✅ ${recipeData.title}`);
  }
  console.log(`✅ ${recipes.length} recettes seedées`);

  // ─── Substitutions ────────────────────────────────────────────────────────
  console.log('🔄 Seed des substitutions...');
  const substitutions = [
    { from: 'Beurre', to: 'Huile d\'olive', ratio: 0.8, note: 'Pour la cuisson uniquement' },
    { from: 'Crème fraîche', to: 'Yaourt nature', ratio: 1.0, note: 'Pour les sauces froides' },
    { from: 'Lait', to: 'Crème fraîche', ratio: 0.7, note: 'Diluer avec de l\'eau' },
    { from: 'Pâtes', to: 'Riz', ratio: 1.0, note: 'Temps de cuisson différent' },
    { from: 'Sauce tomate', to: 'Tomate', ratio: 1.5, note: 'Mixer les tomates fraîches' },
    { from: 'Fromage râpé', to: 'Crème fraîche', ratio: 0.5, note: 'Pour gratiner, moins croustillant' },
  ];

  for (const sub of substitutions) {
    const from = await prisma.ingredient.findUnique({ where: { name: sub.from } });
    const to = await prisma.ingredient.findUnique({ where: { name: sub.to } });
    if (!from || !to) continue;

    await prisma.ingredientSubstitute.upsert({
      where: { fromId_toId: { fromId: from.id, toId: to.id } },
      update: { ratio: sub.ratio, note: sub.note },
      create: { fromId: from.id, toId: to.id, ratio: sub.ratio, note: sub.note },
    });
  }
  console.log(`✅ Substitutions seedées`);

  // ─── Admin ────────────────────────────────────────────────────────────────
  console.log('👤 Seed admin...');
  const adminEmail = 'admin@mixit.app';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Admin Mixit',
        passwordHash: await bcrypt.hash('admin1234!', 12),
        role: 'ADMIN',
      },
    });
    console.log(`✅ Admin créé: ${adminEmail} / admin1234!`);
  } else {
    console.log(`  ⏩ Admin déjà présent`);
  }

  console.log('\n🎉 Seed terminé avec succès !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
