'use client';

import {
  Menu,
} from 'lucide-react';

import { NotificationBell } from '@/components/admin/notification-bell';
import { AdminUserMenu } from '@/components/admin/admin-user-menu';

type AdminHeaderProps = {
  onMenuClick: () => void;
};

export function AdminHeader({
  onMenuClick,
}: AdminHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div>
          <p className="text-sm font-semibold text-slate-900">
            Administration
          </p>

          <p className="hidden text-xs text-slate-400 sm:block">
            Manage your GoCare application
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <NotificationBell />

        <div className="h-6 w-px bg-slate-200" />

        <AdminUserMenu />
      </div>
    </header>
  );
}