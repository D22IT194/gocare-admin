"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  ChevronDown,
  KeyRound,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";

import { useAuth } from "@/features/auth/providers/auth-provider";
import { useAdminLogout } from "@/features/auth/hooks/use-admin-logout";

export function AdminUserMenu() {
  const { user } = useAuth();
  const { logout, loggingOut } = useAdminLogout();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Super Admin";
  const email = user?.email || "admin@gocare.com";
  const photoURL = user?.photoURL;
  const initial = (displayName.charAt(0) || "A").toUpperCase();

  return (
    <div ref={containerRef} className="relative">
      {/* TRIGGER BUTTON */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 rounded-xl border border-transparent p-1.5 transition hover:border-slate-200 hover:bg-slate-50 cursor-pointer"
        aria-label="Admin account menu"
      >
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-sm overflow-hidden">
          {photoURL ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={photoURL}
              alt={displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            initial
          )}
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
        </div>

        <div className="hidden text-left sm:block max-w-[140px]">
          <p className="truncate text-xs font-bold text-slate-800">
            {displayName}
          </p>
          <p className="truncate text-[10px] text-slate-400">
            Super Admin
          </p>
        </div>

        <ChevronDown
          size={14}
          className={`hidden text-slate-400 transition sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* DROPDOWN MENU */}
      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
          {/* USER INFO HEADER */}
          <div className="border-b border-slate-100 px-3 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 overflow-hidden">
                {photoURL ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photoURL}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {displayName}
                  </p>
                  <ShieldCheck size={13} className="text-blue-600 shrink-0" />
                </div>
                <p className="truncate text-[11px] text-slate-500">{email}</p>
              </div>
            </div>
          </div>

          {/* MENU LINKS */}
          <div className="py-1 space-y-0.5 text-xs">
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <User size={15} className="text-slate-400" />
              <span>Admin Profile & Account</span>
            </Link>

            <Link
              href="/settings?tab=security"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <KeyRound size={15} className="text-slate-400" />
              <span>Change Password</span>
            </Link>

            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <BellRing size={15} className="text-slate-400" />
              <span>Notifications & Broadcasts</span>
            </Link>
          </div>

          {/* LOGOUT BUTTON */}
          <div className="border-t border-slate-100 pt-1">
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => {
                setOpen(false);
                void logout();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
              <LogOut size={15} className="text-red-500" />
              <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
