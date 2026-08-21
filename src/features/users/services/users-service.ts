import {
  adminFetch,
} from '@/lib/api/admin-fetch';

import type {
  UserAccountStatus,
  UsersResponse,
} from '../types/user';

export async function getUsers({
  page = 1,
  search = '',
  status,
  contact,
  health,
}: {
  page?: number;
  search?: string;
  status?: UserAccountStatus;
  contact?: 'email' | 'phone' | 'missing';
  health?: 'complete' | 'missing';
} = {}): Promise<UsersResponse> {
  const params =
    new URLSearchParams();

  params.set(
    'page',
    String(page),
  );

  if (search.trim()) {
    params.set(
      'search',
      search.trim(),
    );
  }

  if (status) {
    params.set('status', status);
  }

  if (contact) {
    params.set('contact', contact);
  }

  if (health) {
    params.set('health', health);
  }

  const response =
    await adminFetch<{
      success: boolean;
      data: UsersResponse;
      message?: string;
    }>(
      `/api/admin/users?${params.toString()}`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load users.',
    );
  }

  return response.data;
}
export async function updateUserStatus({
  userId,
  disabled,
}: {
  userId: string;
  disabled: boolean;
}) {
  const response =
    await adminFetch<{
      success: boolean;
      data: {
        userId: string;
        accountStatus:
          | 'active'
          | 'disabled';
      };
      message?: string;
    }>(
      `/api/admin/users/${userId}/status`,
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',
        },

        body: JSON.stringify({
          disabled,
        }),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to update user status.',
    );
  }

  return response.data;
}