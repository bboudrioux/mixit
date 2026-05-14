import { cn } from '@/lib/utils';

const MEAL_CONFIG: Record<string, { emoji: string; bg: string; darkBg: string }> = {
  BREAKFAST: { emoji: '🥐', bg: 'from-amber-100 to-yellow-50',   darkBg: 'dark:from-amber-950 dark:to-yellow-950' },
  LUNCH:     { emoji: '🥗', bg: 'from-green-100 to-emerald-50',  darkBg: 'dark:from-green-950 dark:to-emerald-950' },
  DINNER:    { emoji: '🍝', bg: 'from-red-100 to-orange-50',     darkBg: 'dark:from-red-950 dark:to-orange-950' },
  SNACK:     { emoji: '🧆', bg: 'from-orange-100 to-amber-50',   darkBg: 'dark:from-orange-950 dark:to-amber-950' },
  DESSERT:   { emoji: '🍰', bg: 'from-pink-100 to-rose-50',      darkBg: 'dark:from-pink-950 dark:to-rose-950' },
  DEFAULT:   { emoji: '🍽️', bg: 'from-slate-100 to-gray-50',    darkBg: 'dark:from-slate-800 dark:to-gray-800' },
};

interface RecipeImageProps {
  imageUrl?: string | null;
  mealType?: string;
  title?: string;
  className?: string;
  emojiSize?: string;
}

export function RecipeImage({
  imageUrl,
  mealType,
  title,
  className,
  emojiSize = 'text-4xl',
}: RecipeImageProps) {
  const config = MEAL_CONFIG[mealType ?? ''] ?? MEAL_CONFIG.DEFAULT;

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={title ?? 'Recette'}
        className={cn('w-full h-full object-cover', className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'w-full h-full flex items-center justify-center',
        'bg-gradient-to-br', config.bg, config.darkBg,
        className,
      )}
    >
      <span className={emojiSize} role="img" aria-label={title ?? 'Recette'}>
        {config.emoji}
      </span>
    </div>
  );
}
