'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getUsers,
} from '../services/users-service';

import type {
  UserContactFilter,
  UserHealthFilter,
} from '../components/user-filters';

import type {
  UserAccountStatus,
  UsersResponse,
} from '../types/user';

export function useUsers() {
  const [data, setData] =
    useState<UsersResponse | null>(
      null,
    );

  const [page, setPage] =
    useState(1);

  const [search, setSearch] =
    useState('');

  const [status, setStatus] =
    useState<UserAccountStatus | undefined>();

  const [contact, setContact] =
    useState<UserContactFilter | undefined>();

  const [health, setHealth] =
    useState<UserHealthFilter | undefined>();

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(
      null,
    );

  const loadUsers =
    useCallback(
      async (
        selectedPage = page,
        selectedSearch = search,
        selectedStatus = status,
        selectedContact = contact,
        selectedHealth = health,
      ) => {
        try {
          setLoading(true);
          setError(null);

          const result =
            await getUsers({
              page: selectedPage,
              search: selectedSearch,
              status: selectedStatus,
              contact: selectedContact,
              health: selectedHealth,
            });

          setData(result);
        } catch (error) {
          console.error(
            'Failed to load users:',
            error,
          );

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load users.',
          );
        } finally {
          setLoading(false);
        }
      },
      [page, search, status, contact, health],
    );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function changePage(
    nextPage: number,
  ) {
    setPage(nextPage);
  }

  function changeSearch(
    value: string,
  ) {
    setSearch(value);
    setPage(1);
  }

  function changeStatus(
    value: UserAccountStatus | undefined,
  ) {
    setStatus(value);
    setPage(1);
  }

  function changeContact(
    value: UserContactFilter | undefined,
  ) {
    setContact(value);
    setPage(1);
  }

  function changeHealth(
    value: UserHealthFilter | undefined,
  ) {
    setHealth(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch('');
    setStatus(undefined);
    setContact(undefined);
    setHealth(undefined);
    setPage(1);
  }

  const hasFilters =
    search.trim().length > 0 ||
    status !== undefined ||
    contact !== undefined ||
    health !== undefined;

  return {
    users:
      data?.users ?? [],

    pagination:
      data?.pagination ?? {
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 1,
      },

    page,
    search,
    status,
    contact,
    health,
    hasFilters,

    loading,
    error,

    setPage: changePage,
    setSearch: changeSearch,
    setStatus: changeStatus,
    setContact: changeContact,
    setHealth: changeHealth,
    clearFilters,

    refresh: () =>
      loadUsers(
        page,
        search,
        status,
        contact,
        health,
      ),
  };
}
