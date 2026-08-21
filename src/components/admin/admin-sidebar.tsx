'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

import { adminNavigation } from '@/lib/navigation/admin-navigation';

type AdminSidebarProps = {
  onNavigate?: () => void;
};

export function AdminSidebar({
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}

      <div className="flex h-16 items-center border-b border-slate-200 px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <ShieldCheck size={20} />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-900">
              GoCare
            </p>

            <p className="text-[11px] font-medium text-slate-400">
              ADMIN PANEL
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-6">
          {adminNavigation.map(
            (section) => (
              <div key={section.label}>
                <p className="mb-2 px-3 text-[10px] font-bold tracking-wider text-slate-400">
                  {section.label}
                </p>

                <div className="space-y-1">
                  {section.items.map(
                    (item) => {
                      const Icon =
                        item.icon;

                      const active =
                        isNavigationActive(
                          pathname,
                          item.href,
                        );

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={
                            onNavigate
                          }
                          className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                            active
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Icon
                            size={18}
                            strokeWidth={
                              active
                                ? 2.2
                                : 1.8
                            }
                            className={
                              active
                                ? 'text-blue-600'
                                : 'text-slate-400 group-hover:text-slate-600'
                            }
                          />

                          <span>
                            {item.label}
                          </span>
                        </Link>
                      );
                    },
                  )}
                </div>
              </div>
            ),
          )}
        </div>
      </nav>

      {/* Footer */}

      <div className="border-t border-slate-200 p-3">
        <div className="rounded-lg bg-slate-50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <ShieldCheck size={14} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-700">
                Super Admin
              </p>

              <p className="truncate text-[10px] text-slate-400">
                Full access
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function isNavigationActive(
  pathname: string,
  href: string,
) {
  if (href === '/dashboard') {
    return pathname === '/dashboard';
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}