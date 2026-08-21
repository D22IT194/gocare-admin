'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  LockKeyhole,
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

  const [showPassword, setShowPassword] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (
    data: LoginFormData,
  ) => {
    setIsLoading(true);

    try {
      const user = await loginAdmin(
        data.email,
        data.password,
      );

      if (!isSuperAdmin(user.uid)) {
        await logoutAdmin();

        toast.error(
          'You are not authorized to access the GoCare Admin Panel.',
        );

        return;
      }

      toast.success('Login successful');

      router.replace('/dashboard');
    } catch (error: unknown) {
      console.error(
        'Admin login error:',
        error,
      );

      toast.error(
        getLoginErrorMessage(error),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      {/* Email */}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Email address
        </label>

        <div className="relative">
          <Mail
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />

          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="admin@example.com"
            {...register('email')}
            className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm outline-none transition focus:ring-2 ${
              errors.email
                ? 'border-red-400 focus:ring-red-100'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />
        </div>

        {errors.email && (
          <p className="mt-1.5 text-xs text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Password
        </label>

        <div className="relative">
          <LockKeyhole
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />

          <input
            id="password"
            type={
              showPassword
                ? 'text'
                : 'password'
            }
            autoComplete="current-password"
            placeholder="Enter your password"
            {...register('password')}
            className={`h-11 w-full rounded-lg border bg-white pl-10 pr-11 text-sm outline-none transition focus:ring-2 ${
              errors.password
                ? 'border-red-400 focus:ring-red-100'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword(
                (value) => !value,
              )
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label={
              showPassword
                ? 'Hide password'
                : 'Show password'
            }
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        {errors.password && (
          <p className="mt-1.5 text-xs text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Submit */}

      <button
        type="submit"
        disabled={isLoading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Signing in...
          </>
        ) : (
          <>
            <ShieldCheck size={18} />
            Sign in
          </>
        )}
      </button>
    </form>
  );
}

function getLoginErrorMessage(
  error: unknown,
): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error
  ) {
    const code = String(
      (error as { code: unknown }).code,
    );

    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Invalid email or password.';

      case 'auth/too-many-requests':
        return 'Too many login attempts. Please try again later.';

      case 'auth/user-disabled':
        return 'This account has been disabled.';

      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
    }
  }

  return 'Unable to sign in. Please try again.';
}