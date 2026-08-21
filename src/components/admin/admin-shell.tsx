'use client';

import { useState } from 'react';

import { AdminHeader } from './admin-header';
import { AdminSidebar } from './admin-sidebar';
import { MobileSidebar } from './mobile-sidebar';

type AdminShellProps = {
  children: React.ReactNode;
};

export function AdminShell({
  children,
}: AdminShellProps) {
  const [
    mobileSidebarOpen,
    setMobileSidebarOpen,
  ] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop Sidebar */}

      <div className="hidden lg:flex">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar */}

      <MobileSidebar
        open={mobileSidebarOpen}
        onClose={() =>
          setMobileSidebarOpen(false)
        }
      />

      {/* Main */}

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          onMenuClick={() =>
            setMobileSidebarOpen(true)
          }
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}