'use client';

import {
  useState,
} from 'react';

import {
  updateUserStatus,
} from '../services/users-service';

export function useUserStatus() {
  const [
    updating,
    setUpdating,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  async function updateStatus({
    userId,
    disabled,
  }: {
    userId: string;
    disabled: boolean;
  }) {
    try {
      setUpdating(true);
      setError(null);

      return await updateUserStatus({
        userId,
        disabled,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to update user status.';

      setError(message);

      throw error;
    } finally {
      setUpdating(false);
    }
  }

  return {
    updating,
    error,
    updateStatus,
  };
}