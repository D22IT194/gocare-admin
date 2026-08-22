'use client';

import {
  useMemo,
  useState,
} from 'react';

import Link from 'next/link';

import {
  usePathname,
} from 'next/navigation';

import {
  ChevronRight,
  HeartPulse,
  LogOut,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';

import {
  adminNavigation,
  type AdminNavigationItem,
  type AdminNavigationSection,
} from '@/lib/navigation/admin-navigation';

import {
  useAuth,
} from '@/features/auth/providers/auth-provider';

import {
  useAdminLogout,
} from '@/features/auth/hooks/use-admin-logout';

type AdminSidebarProps = {
  onNavigate?: () => void;
};

// ============================================================
// ACTIVE GROUPS
// ============================================================

function getActiveGroups(
  pathname: string,
): Record<string, boolean> {
  const activeGroups: Record<
    string,
    boolean
  > = {};

  adminNavigation.forEach(
    (section) => {
      section.items.forEach(
        (item) => {
          if (item.children) {
            const hasActiveChild =
              item.children.some(
                (child) =>
                  pathname ===
                    child.href ||
                  pathname.startsWith(
                    `${child.href}/`,
                  ),
              );

            if (
              hasActiveChild
            ) {
              activeGroups[
                item.label
              ] = true;
            }
          }
        },
      );
    },
  );

  return activeGroups;
}

// ============================================================
// SIDEBAR
// ============================================================

export function AdminSidebar({
  onNavigate,
}: AdminSidebarProps) {
  const pathname =
    usePathname();

  const {
    user,
  } = useAuth();

  const {
    logout,
    loggingOut,
  } =
    useAdminLogout();

  const [
    search,
    setSearch,
  ] = useState('');

  const [
    expandedGroups,
    setExpandedGroups,
  ] = useState<
    Record<string, boolean>
  >({});

  const activeGroups =
    useMemo(
      () =>
        getActiveGroups(
          pathname,
        ),
      [pathname],
    );

  // ==========================================================
  // TOGGLE GROUP
  // ==========================================================

  const toggleGroup = (
    groupLabel: string,
  ) => {
    setExpandedGroups(
      (prev) => {
        const current =
          prev[groupLabel] ??
          activeGroups[
            groupLabel
          ] ??
          false;

        return {
          ...prev,

          [groupLabel]:
            !current,
        };
      },
    );
  };

  // ==========================================================
  // SEARCH / FILTER
  // ==========================================================

  const filteredSections =
    useMemo<AdminNavigationSection[]>(
      () => {
        const query =
          search
            .trim()
            .toLowerCase();

        if (!query) {
          return adminNavigation;
        }

        return adminNavigation
          .map(
            (section) => {
              const filteredItems =
                section.items
                  .map(
                    (item) => {
                      const matchesParent =
                        item.label
                          .toLowerCase()
                          .includes(
                            query,
                          );

                      const matchingChildren =
                        item.children?.filter(
                          (
                            child,
                          ) =>
                            child.label
                              .toLowerCase()
                              .includes(
                                query,
                              ),
                        );

                      if (
                        matchesParent ||
                        (matchingChildren &&
                          matchingChildren.length >
                            0)
                      ) {
                        return {
                          ...item,

                          children:
                            matchingChildren ??
                            item.children,
                        };
                      }

                      return null;
                    },
                  )
                  .filter(
                    Boolean,
                  ) as AdminNavigationItem[];

              return {
                ...section,
                items:
                  filteredItems,
              };
            },
          )
          .filter(
            (section) =>
              section.items
                .length > 0,
          );
      },
      [search],
    );

  // ==========================================================
  // USER
  // ==========================================================

  const displayName =
    user?.displayName ||
    user?.email?.split(
      '@',
    )[0] ||
    'Super Admin';

  const photoURL =
    user?.photoURL;

  const initial =
    (
      displayName.charAt(
        0,
      ) || 'A'
    ).toUpperCase();

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-slate-200 bg-white text-slate-800 shadow-sm">

      {/* ================================================== */}
      {/* BRAND HEADER */}
      {/* ================================================== */}

      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">

        <Link
          href="/dashboard"
          onClick={
            onNavigate
          }
          className="flex items-center gap-3 transition hover:opacity-90"
        >

          {/* LOGO */}

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
            <HeartPulse
              size={21}
            />
          </div>

          {/* BRAND TEXT */}

          <div>

            <div className="flex items-center gap-1.5">

              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                GoCare
              </span>

              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                Admin
              </span>

            </div>

            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Operations Hub
            </p>

          </div>

        </Link>

      </div>

      {/* ================================================== */}
      {/* QUICK SEARCH */}
      {/* ================================================== */}

      <div className="border-b border-slate-100 px-4 py-3.5">

        <div className="relative">

          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(
              event,
            ) =>
              setSearch(
                event.target
                  .value,
              )
            }
            placeholder="Search pages & submenus..."
            className="h-9.5 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          {search ? (
            <button
              type="button"
              onClick={() =>
                setSearch('')
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          ) : null}

        </div>

      </div>

      {/* ================================================== */}
      {/* NAVIGATION */}
      {/* ================================================== */}

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">

        {filteredSections.length ===
        0 ? (

          <div className="px-4 py-8 text-center text-sm text-slate-400">
            No pages match &ldquo;
            {search}
            &rdquo;
          </div>

        ) : (

          filteredSections.map(
            (section) => (

              <div
                key={
                  section.label
                }
                className="space-y-1.5"
              >

                {/* SECTION TITLE */}

                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                  {section.label}
                </p>

                <div className="space-y-1">

                  {section.items.map(
                    (item) => {

                      const Icon =
                        item.icon;

                      const hasChildren =
                        Boolean(
                          item.children &&
                            item.children
                              .length >
                              0,
                        );

                      const isExpanded =
                        search
                          ? true
                          : (
                              expandedGroups[
                                item.label
                              ] ??
                              activeGroups[
                                item.label
                              ] ??
                              false
                            );

                      // ==================================================
                      // SINGLE LINK
                      // ==================================================

                      if (
                        !hasChildren &&
                        item.href
                      ) {
                        const active =
                          isRouteActive(
                            pathname,
                            item.href,
                          );

                        return (
                          <Link
                            key={
                              item.href
                            }
                            href={
                              item.href
                            }
                            onClick={
                              onNavigate
                            }
                            className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                              active
                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                          >

                            <div className="flex min-w-0 items-center gap-3">

                              <Icon
                                size={18}
                                className={
                                  active
                                    ? 'text-white'
                                    : 'text-slate-400 group-hover:text-slate-700'
                                }
                              />

                              <span className="truncate">
                                {
                                  item.label
                                }
                              </span>

                            </div>

                            {item.badge ? (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  active
                                    ? 'bg-white/20 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {
                                  item.badge
                                }
                              </span>
                            ) : null}

                          </Link>
                        );
                      }

                      // ==================================================
                      // CHILDREN
                      // ==================================================

                      const hasActiveChild =
                        item.children?.some(
                          (
                            child,
                          ) =>
                            isRouteActive(
                              pathname,
                              child.href,
                            ),
                        );

                      return (
                        <div
                          key={
                            item.label
                          }
                          className="space-y-1"
                        >

                          {/* PARENT */}

                          <button
                            type="button"
                            onClick={() =>
                              toggleGroup(
                                item.label,
                              )
                            }
                            className={`group flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                              hasActiveChild &&
                              !isExpanded
                                ? 'bg-blue-50 text-blue-700'
                                : isExpanded
                                  ? 'bg-slate-50/80 font-bold text-slate-900'
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                          >

                            <div className="flex min-w-0 items-center gap-3">

                              <Icon
                                size={18}
                                className={
                                  hasActiveChild ||
                                  isExpanded
                                    ? 'text-blue-600'
                                    : 'text-slate-400 group-hover:text-slate-600'
                                }
                              />

                              <span className="truncate">
                                {
                                  item.label
                                }
                              </span>

                            </div>

                            <div className="flex items-center gap-2">

                              {item.children ? (
                                <span className="text-[11px] font-medium text-slate-400">
                                  {
                                    item
                                      .children
                                      .length
                                  }
                                </span>
                              ) : null}

                              <ChevronRight
                                size={
                                  15
                                }
                                className={`text-slate-400 transition-transform duration-200 ${
                                  isExpanded
                                    ? 'rotate-90 text-blue-600'
                                    : ''
                                }`}
                              />

                            </div>

                          </button>

                          {/* SUB MENU */}

                          {isExpanded &&
                          item.children ? (
                            <div className="relative ml-4 space-y-0.5 border-l-2 border-slate-100 py-1 pl-4">

                              {item.children.map(
                                (
                                  child,
                                ) => {

                                  const childActive =
                                    isRouteActive(
                                      pathname,
                                      child.href,
                                    );

                                  return (
                                    <Link
                                      key={
                                        child.href
                                      }
                                      href={
                                        child.href
                                      }
                                      onClick={
                                        onNavigate
                                      }
                                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                                        childActive
                                          ? 'border-l-2 border-blue-600 bg-blue-50 font-bold text-blue-700'
                                          : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                      }`}
                                    >

                                      <span className="truncate">
                                        {
                                          child.label
                                        }
                                      </span>

                                      {child.badge ? (
                                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                          {
                                            child.badge
                                          }
                                        </span>
                                      ) : null}

                                    </Link>
                                  );
                                },
                              )}

                            </div>
                          ) : null}

                        </div>
                      );
                    },
                  )}

                </div>

              </div>
            ),
          )
        )}

      </nav>

      {/* ================================================== */}
      {/* FOOTER USER CARD */}
      {/* ================================================== */}

      <div className="border-t border-slate-100 bg-slate-50/50 p-3.5">

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">

          <Link
            href="/settings"
            onClick={
              onNavigate
            }
            className="flex min-w-0 flex-1 items-center gap-3 transition hover:opacity-80"
          >

            {/* AVATAR */}

            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-sm">

              {photoURL ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={
                    photoURL
                  }
                  alt={
                    displayName
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                initial
              )}

            </div>

            {/* USER INFO */}

            <div className="min-w-0 flex-1">

              <div className="flex items-center gap-1">

                <p className="truncate text-sm font-bold text-slate-800">
                  {
                    displayName
                  }
                </p>

                <ShieldCheck
                  size={
                    14
                  }
                  className="shrink-0 text-blue-600"
                />

              </div>

              <p className="truncate text-xs text-slate-400">
                Super Admin
              </p>

            </div>

          </Link>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={() =>
              void logout()
            }
            disabled={
              loggingOut
            }
            title="Sign Out"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <LogOut
              size={16}
            />
          </button>

        </div>

      </div>

    </aside>
  );
}

// ============================================================
// ROUTE ACTIVE
// ============================================================

function isRouteActive(
  pathname: string,
  href: string,
): boolean {
  if (
    href ===
    '/dashboard'
  ) {
    return (
      pathname ===
      '/dashboard'
    );
  }

  return (
    pathname === href ||
    pathname.startsWith(
      `${href}/`,
    )
  );
}