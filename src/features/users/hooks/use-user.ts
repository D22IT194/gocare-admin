'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getEmergencyContacts,
  getUserById,
} from '../services/user-service';

import type {
  AdminUser,
  EmergencyContact,
} from '../types/user';

export function useUser(
  userId: string,
) {
  const [user, setUser] =
    useState<AdminUser | null>(null);

  const [
    emergencyContacts,
    setEmergencyContacts,
  ] = useState<
    EmergencyContact[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadUser =
    useCallback(async () => {
      if (!userId) {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const [
          userData,
          contacts,
        ] = await Promise.all([
          getUserById(userId),
          getEmergencyContacts(
            userId,
          ),
        ]);

        setUser(userData);
        setEmergencyContacts(
          contacts,
        );
      } catch (error) {
        console.error(
          'Failed to load user:',
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load user.',
        );
      } finally {
        setLoading(false);
      }
    }, [userId]);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  return {
    user,
    setUser,
    emergencyContacts,
    loading,
    error,
    refresh: loadUser,
  };
}