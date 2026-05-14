'use client';

import * as Toast from '@radix-ui/react-toast';
import { create } from 'zustand';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastStore {
  toasts: ToastItem[];
  add: (message: string, type?: ToastType) => void;
  remove: (id: string) => void;
}

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  add: (message, type = 'info') =>
    set((s) => ({
      toasts: [...s.toasts, { id: crypto.randomUUID(), message, type }],
    })),
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

const icons = {
  success: <CheckCircle size={18} className="text-brand-green shrink-0" />,
  error:   <AlertCircle size={18} className="text-red-500 shrink-0" />,
  info:    <Info size={18} className="text-blue-500 shrink-0" />,
};

export function Toaster() {
  const { toasts, remove } = useToast();

  return (
    <Toast.Provider swipeDirection="right">
      {toasts.map((t) => (
        <Toast.Root
          key={t.id}
          open
          onOpenChange={(open) => !open && remove(t.id)}
          duration={3500}
          className={cn(
            'flex items-center gap-3 bg-white rounded-2xl shadow-lg border border-gray-100',
            'px-4 py-3 text-sm text-brand-slate',
            'data-[state=open]:animate-slide-up data-[state=closed]:animate-fade-in',
          )}
        >
          {icons[t.type]}
          <Toast.Description className="flex-1">{t.message}</Toast.Description>
          <Toast.Close onClick={() => remove(t.id)}>
            <X size={14} className="text-gray-400 hover:text-brand-slate" />
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport className="fixed bottom-20 right-4 left-4 max-w-sm mx-auto flex flex-col gap-2 z-50" />
    </Toast.Provider>
  );
}
