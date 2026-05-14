'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useToast } from '@/components/ui/toaster';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useState } from 'react';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { add: toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await authApi.login(data);
      setAuth(res.user, res.accessToken);
      router.push('/dashboard');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Email ou mot de passe incorrect', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative"
      style={{ background: 'var(--bg)' }}>
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="text-5xl mb-3">🍳</div>
          <h1 className="font-outfit text-3xl font-bold">Mixit</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Mix it, Match it, Meal it.</p>
        </div>

        {/* Form */}
        <div className="rounded-3xl p-6 space-y-4 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-outfit font-bold text-lg">Connexion</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input
                {...register('email')}
                className="input"
                type="email"
                placeholder="Email"
                autoComplete="email"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <input
                {...register('password')}
                className="input"
                type="password"
                placeholder="Mot de passe"
                autoComplete="current-password"
              />
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading
                ? <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Se connecter'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Pas de compte ?{' '}
          <Link href="/register" className="font-semibold hover:underline" style={{ color: 'var(--green)' }}>
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}
