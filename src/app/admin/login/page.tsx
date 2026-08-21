'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { LoginForm } from '@/features/auth/components/login-form';

function AdminLoginContent() {
  const searchParams = useSearchParams();

  const unauthorized =
    searchParams.get('error') ===
    'unauthorized';

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <ShieldCheck size={28} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            GoCare Admin
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Super Admin Portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {unauthorized && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              You are not authorized to access
              the GoCare Admin Panel.
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Sign in
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter your administrator credentials
              to continue.
            </p>
          </div>

          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          GoCare Administration
        </p>
      </div>
    </main>
  );
}

function AdminLoginFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-slate-200" />
          <div className="mx-auto h-6 w-40 rounded bg-slate-200" />
          <div className="mx-auto h-4 w-56 rounded bg-slate-100" />
          <div className="mt-8 h-11 rounded-lg bg-slate-100" />
          <div className="h-11 rounded-lg bg-slate-100" />
          <div className="h-11 rounded-lg bg-blue-100" />
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<AdminLoginFallback />}>
      <AdminLoginContent />
    </Suspense>
  );
}
