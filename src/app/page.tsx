'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

import { useAuth } from '@/features/auth/providers/auth-provider';

export default function Home() {
  const router = useRouter();
  const { user, loading, isSuperAdmin } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (user && isSuperAdmin) {
      router.replace('/dashboard');
    } else {
      router.replace('/admin/login');
    }
  }, [user, loading, isSuperAdmin, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md animate-pulse">
          <ShieldCheck size={24} />
        </div>
        <p className="text-sm font-semibold text-slate-700">Loading GoCare Admin...</p>
      </div>
    </main>
  );
}