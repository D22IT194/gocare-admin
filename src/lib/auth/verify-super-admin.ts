import type { NextRequest } from 'next/server';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { adminAuth } from '@/lib/firebase/admin';
import { SUPER_ADMIN_UID } from '@/lib/auth/admin-config';

export async function verifySuperAdmin(
  requestOrToken?: NextRequest | string | null,
) {
  if (typeof requestOrToken === 'string') {
    if (!SUPER_ADMIN_UID) {
      throw new Error(
        'Super Admin UID is not configured.',
      );
    }

    const idToken = requestOrToken.trim();

    if (!idToken) {
      throw new Error(
        'Missing Firebase ID token.',
      );
    }

    const decodedToken =
      await adminAuth.verifyIdToken(idToken);

    if (decodedToken.uid !== SUPER_ADMIN_UID) {
      throw new Error(
        'Super Admin access denied.',
      );
    }

    return decodedToken;
  }

  return requireSuperAdmin(requestOrToken);
}
