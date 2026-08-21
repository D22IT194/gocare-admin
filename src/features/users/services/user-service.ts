import { adminFetch } from '@/lib/api/admin-fetch';

import type {
  AdminUser,
  AdminUserDetail,
  EmergencyContact,
} from '../types/user';

export type UsersPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

type UsersResponse = {
  success: boolean;
  data: AdminUser[];
  pagination: UsersPagination;
};

type UserResponse = {
  success: boolean;
  data: AdminUser;
};

type EmergencyContactsResponse = {
  success: boolean;
  data: EmergencyContact[];
};

export async function getUsers({
  page = 1,
  search = '',
}: {
  page?: number;
  search?: string;
} = {}) {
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

  const response =
    await adminFetch<UsersResponse>(
      `/api/admin/users?${params.toString()}`,
    );

  return {
    users: response.data,
    pagination:
      response.pagination,
  };
}

export async function getUserById(
  userId: string,
) {
  const response =
    await adminFetch<UserResponse>(
      `/api/admin/users/${userId}`,
    );

  return response.data;
}

export async function getEmergencyContacts(
  userId: string,
) {
  const response =
    await adminFetch<EmergencyContactsResponse>(
      `/api/admin/users/${userId}/emergency-contacts`,
    );

  return response.data;
}