'use client';

import { ProtectedRoute } from '@/features/auth/components/protected-route';
import { AdminShell } from '@/components/admin/admin-shell';

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ProtectedRoute>
      <AdminShell>
        {children}
      </AdminShell>
    </ProtectedRoute>
  );
}