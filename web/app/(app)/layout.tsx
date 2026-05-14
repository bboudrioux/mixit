import { BottomNav } from '@/components/ui/bottom-nav';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto relative">
      <div className="fixed top-3 right-3 z-50">
        <ThemeToggle />
      </div>
      <main className="flex-1 pb-20 px-4 pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
