'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { AuthSkeleton } from '@/components/common/skeleton';
import { useAuth } from '../providers/auth-provider';

export function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    loading,
    isSuperAdmin,
  } = useAuth();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace(
        `/admin/login?redirect=${encodeURIComponent(pathname)}`,
      );

      return;
    }

    if (!isSuperAdmin) {
      router.replace('/admin/login?error=unauthorized');
    }
  }, [
    user,
    loading,
    isSuperAdmin,
    router,
    pathname,
  ]);

  if (loading) {
    return <AuthSkeleton />;
  }

  if (!user || !isSuperAdmin) {
    return <AuthSkeleton />;
  }

  return <>{children}</>;
}