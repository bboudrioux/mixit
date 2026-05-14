'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Home, Archive, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', label: 'Accueil',   icon: Home },
  { href: '/search',    label: 'Recherche', icon: Search },
  { href: '/pantry',    label: 'Pantry',    icon: Archive },
  { href: '/profile',   label: 'Profil',    icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto z-40 border-t"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-around h-16 px-2">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-150',
              )}
              style={{ color: active ? 'var(--green)' : 'var(--text-muted)' }}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
                className={cn('transition-transform', active && 'scale-110')}
              />
              <span className={cn('text-xs font-medium', active && 'font-semibold')}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="h-safe-bottom" style={{ background: 'var(--surface)' }} />
    </nav>
  );
}
