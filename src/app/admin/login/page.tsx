'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  Building2,
  HeartPulse,
  Lock,
  Pill,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { LoginForm } from '@/features/auth/components/login-form';

function AdminLoginContent() {
  const searchParams = useSearchParams();
  const unauthorized = searchParams.get('error') === 'unauthorized';

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl grid lg:grid-cols-12">
        {/* LEFT BRANDING PANEL */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 sm:p-12 text-white flex flex-col justify-between lg:col-span-6">
          <div className="relative z-10">
            {/* LOGO */}
            <div className="flex items-center gap-3 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-inner border border-white/30 text-white">
                <HeartPulse size={26} />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight">GoCare</span>
                <span className="block text-[10px] font-bold tracking-widest text-blue-200 uppercase">
                  Healthcare Admin
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur-sm border border-white/20">
                <ShieldCheck size={14} /> Super Admin Control Hub
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug">
                Unified Medical & Healthcare Management
              </h1>
              <p className="text-sm text-blue-100/85 leading-relaxed">
                Coordinate emergency dispatch, doctor directories, healthcare facilities, verified medicines, first-aid manuals, and app announcements in real time.
              </p>
            </div>

            {/* FEATURE PILLS */}
            <div className="mt-8 grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5 backdrop-blur-sm border border-white/10">
                <Stethoscope size={16} className="text-blue-200" />
                <span>Doctor Directory</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5 backdrop-blur-sm border border-white/10">
                <Building2 size={16} className="text-blue-200" />
                <span>Healthcare Facilities</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5 backdrop-blur-sm border border-white/10">
                <Pill size={16} className="text-blue-200" />
                <span>Medicines Catalog</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/10 p-2.5 backdrop-blur-sm border border-white/10">
                <Activity size={16} className="text-blue-200" />
                <span>Live Broadcasts</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-blue-200">
            <span className="flex items-center gap-1.5 font-medium">
              <Lock size={13} /> 256-bit Secure Session
            </span>
            <span className="text-[11px] text-blue-200/70">v2.4.0 SuperAdmin</span>
          </div>
        </div>

        {/* RIGHT LOGIN FORM PANEL */}
        <div className="p-8 sm:p-12 bg-white flex flex-col justify-center lg:col-span-6">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Administrator Sign In
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter your authorized Super Admin credentials to access the control panel.
              </p>
            </div>

            {unauthorized && (
              <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 shadow-sm">
                <AlertTriangle size={17} className="shrink-0 text-red-600 mt-0.5" />
                <div>
                  <strong className="font-semibold block mb-0.5">Access Denied</strong>
                  Your account does not possess Super Admin permissions to access this portal.
                </div>
              </div>
            )}

            <LoginForm />

            <p className="mt-8 text-center text-[11px] text-slate-400">
              GoCare Medical Operations · All rights reserved
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

function AdminLoginFallback() {
  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl animate-pulse space-y-4">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-700" />
        <div className="h-6 w-48 mx-auto rounded bg-slate-700" />
        <div className="h-4 w-64 mx-auto rounded bg-slate-800" />
        <div className="space-y-3 pt-4">
          <div className="h-11 rounded-xl bg-slate-800" />
          <div className="h-11 rounded-xl bg-slate-800" />
          <div className="h-11 rounded-xl bg-blue-600/50" />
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
