'use client';

import {
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { firebaseAuth } from '@/lib/firebase';
import { isSuperAdmin } from '@/lib/auth/admin-config';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isSuperAdmin: boolean;
};

const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        firebaseAuth,
        (currentUser) => {
          setUser(currentUser);
          setLoading(false);
        },
      );

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isSuperAdmin: isSuperAdmin(
        user?.uid ?? null,
      ),
    }),
    [user, loading],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider',
    );
  }

  return context;
}