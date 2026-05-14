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
  name: z.string().min(2, 'Minimum 2 caractères').max(50),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Minimum 8 caractères'),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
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
      const res = await authApi.register(data);
      setAuth(res.user, res.accessToken);
      toast('Bienvenue sur Mixit ! 🍳', 'success');
      router.push('/dashboard');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Une erreur est survenue', 'error');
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
        <div className="text-center">
          <div className="text-5xl mb-3">🍳</div>
          <h1 className="font-outfit text-3xl font-bold">Mixit</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Créez votre compte gratuit</p>
        </div>

        <div className="rounded-3xl p-6 space-y-4 border"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-outfit font-bold text-lg">Inscription</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input
                {...register('name')}
                className="input"
                placeholder="Votre prénom"
                autoComplete="given-name"
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
            </div>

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
                placeholder="Mot de passe (8 caractères min.)"
                autoComplete="new-password"
              />
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading
                ? <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Créer mon compte'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Déjà un compte ?{' '}
          <Link href="/login" className="font-semibold hover:underline" style={{ color: 'var(--green)' }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
