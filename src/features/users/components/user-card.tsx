"use client";

import { Eye, Mail, Phone } from "lucide-react";

import type { AdminUser } from "../types/user";
import { UserAvatar } from "./user-avatar";
import { UserStatusBadge } from "./user-status-badge";

type Props = {
  user: AdminUser;
  onView: () => void;
};

export function UserCard({ user, onView }: Props) {
  const profile = user.profile;
  const name = profile?.name || "Unnamed User";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md">
      <div className="flex flex-1 flex-col p-4">
        <div className="flex gap-3">
          <UserAvatar
            name={profile?.name}
            photoUrl={profile?.photoUrl}
            size="md"
          />

          <div className="min-w-0 flex-1">
            <button type="button" onClick={onView} className="text-left">
              <h3 className="truncate text-sm font-bold text-slate-900 hover:text-blue-600">
                {name}
              </h3>
            </button>
            <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
              {user.id}
            </p>
            <div className="mt-2">
              <UserStatusBadge status={user.accountStatus} />
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-xl bg-slate-50 px-3 py-3">
          <p className="flex items-center gap-2 truncate text-xs text-slate-600">
            <Mail size={13} className="shrink-0 text-slate-400" />
            <span className="truncate">{profile?.email || "No email"}</span>
          </p>
          <p className="flex items-center gap-2 truncate text-xs text-slate-600">
            <Phone size={13} className="shrink-0 text-slate-400" />
            <span className="truncate">
              {profile?.phoneNumber || "No phone"}
            </span>
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={onView}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Eye size={15} />
          View profile
        </button>
      </div>
    </article>
  );
}
