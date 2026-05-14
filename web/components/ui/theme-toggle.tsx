'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-9 h-9" />;

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className={`w-9 h-9 rounded-full flex items-center justify-center
                  bg-[var(--bg-muted)] text-[var(--text-muted)]
                  hover:text-[var(--text)] transition-all duration-200 ${className ?? ''}`}
      aria-label="Changer le thème"
    >
      {theme === 'dark'
        ? <Sun size={16} className="text-amber-400" />
        : <Moon size={16} />}
    </button>
  );
}
