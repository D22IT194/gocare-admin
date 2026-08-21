'use client';

import {
  Bell,
  Menu,
} from 'lucide-react';

import { useAuth } from '@/features/auth/providers/auth-provider';

type AdminHeaderProps = {
  onMenuClick: () => void;
};

export function AdminHeader({
  onMenuClick,
}: AdminHeaderProps) {
  const { user } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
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

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={18} />

          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-blue-600" />
        </button>

        <div className="hidden h-6 w-px bg-slate-200 sm:block" />

        <div className="hidden text-right sm:block">
          <p className="max-w-44 truncate text-xs font-semibold text-slate-700">
            {user?.email ?? 'Super Admin'}
          </p>

          <p className="text-[10px] text-slate-400">
            Super Admin
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
          {getInitial(user?.email)}
        </div>
      </div>
    </header>
  );
}

function getInitial(
  email?: string | null,
) {
  if (!email) {
    return 'A';
  }

  return email
    .charAt(0)
    .toUpperCase();
}