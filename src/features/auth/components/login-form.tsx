'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
  loginSchema,
  type LoginFormData,
} from '../schemas/login-schema';
import { loginAdmin, logoutAdmin } from '../services/auth-service';
import { isSuperAdmin } from '@/lib/auth/admin-config';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem('gocare_admin_email');
      if (savedEmail) {
        setValue('email', savedEmail);
      }
    } catch {
      // Ignore localStorage issues
    }
  }, [setValue]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (rememberEmail) {
        localStorage.setItem('gocare_admin_email', data.email);
      } else {
        localStorage.removeItem('gocare_admin_email');
      }

      const user = await loginAdmin(data.email, data.password);

      if (!isSuperAdmin(user.uid)) {
        await logoutAdmin();
        const unauthorizedMsg =
          'Access Denied: Your account is authenticated but does not possess Super Admin privileges.';
        setErrorMessage(unauthorizedMsg);
        toast.error(unauthorizedMsg);
        return;
      }

      toast.success('Welcome back, Super Admin!');
      router.replace(redirectUrl);
    } catch (error: unknown) {
      console.error('Admin login error:', error);
      const message = getLoginErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-700">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
          <div className="min-w-0">{errorMessage}</div>
        </div>
      ) : null}

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
        >
          Admin Email
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="admin@gocare.com"
            disabled={isLoading}
            {...register('email')}
            className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:bg-slate-50 ${
              errors.email
                ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            Password
          </label>
        </div>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••••••"
            disabled={isLoading}
            {...register('password')}
            className={`h-11 w-full rounded-xl border bg-white pl-10 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:bg-slate-50 ${
              errors.password
                ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={isLoading}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Remember me & security badge */}
      <div className="flex items-center justify-between pt-1">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={rememberEmail}
            onChange={(e) => setRememberEmail(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Remember email
        </label>

        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
          <ShieldCheck size={13} className="text-emerald-600" />
          SSL Encrypted
        </span>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={isLoading}
        className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Verifying credentials...
          </>
        ) : (
          <>
            <LogIn size={18} />
            Sign in to Admin Portal
          </>
        )}
      </button>
    </form>
  );
}

function getLoginErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code);

    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Invalid admin email or password.';
      case 'auth/too-many-requests':
        return 'Too many sign-in attempts. Please wait a moment and try again.';
      case 'auth/user-disabled':
        return 'This admin account has been disabled.';
      case 'auth/network-request-failed':
        return 'Network connection error. Please check your internet connection.';
    }
  }

  return error instanceof Error
    ? error.message
    : 'Unable to sign in. Please verify your administrator credentials.';
}