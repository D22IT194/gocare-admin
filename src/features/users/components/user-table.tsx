'use client';

import {
  Eye,
  UserRound,
} from 'lucide-react';

import {
  useRouter,
} from 'next/navigation';

import type {
  AdminUser,
} from '../types/user';

import {
  UserStatusBadge,
} from './user-status-badge';

type Props = {
  users: AdminUser[];
};

export function UserTable({
  users,
}: Props) {
  const router =
    useRouter();

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <UserRound
          className="mx-auto text-slate-300"
          size={42}
        />

        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          No users found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your search.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                User
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Phone
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {users.map(
              (user) => {
                const profile =
                  user.profile;

                return (
                  <tr
                    key={user.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={
                            profile?.name
                          }
                          photoUrl={
                            profile?.photoUrl
                          }
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {profile?.name ||
                              'Unnamed User'}
                          </p>

                          <p className="mt-0.5 max-w-[220px] truncate text-xs text-slate-400">
                            {user.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-700">
                        {profile?.email ||
                          '—'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-700">
                        {profile?.phoneNumber ||
                          '—'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <UserStatusBadge
                        status={
                          user.accountStatus
                        }
                      />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/users/${user.id}`,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={16} />

                        View
                      </button>
                    </td>
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UserAvatar({
  name,
  photoUrl,
}: {
  name?: string | null;
  photoUrl?: string | null;
}) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name ?? 'User'}
        className="h-10 w-10 rounded-full object-cover"
      />
    );
  }

  const initial =
    name?.trim()
      ? name
          .trim()
          .charAt(0)
          .toUpperCase()
      : 'U';

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
      {initial}
    </div>
  );
}