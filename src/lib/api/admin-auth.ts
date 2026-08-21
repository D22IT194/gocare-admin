import { headers } from 'next/headers';
import type { NextRequest } from 'next/server';

import { adminAuth } from '@/lib/firebase/admin';
import { SUPER_ADMIN_UID } from '@/lib/auth/admin-config';

async function getAuthorizationHeader(
  request?: NextRequest | null,
) {
  if (
    request &&
    typeof request.headers?.get === 'function'
  ) {
    return request.headers.get('authorization');
  }

  const headerList = await headers();

  return headerList.get('authorization');
}

export async function requireSuperAdmin(
  request?: NextRequest | null,
) {
  if (!SUPER_ADMIN_UID) {
    throw new Error(
      'Super Admin UID is not configured.',
    );
  }

  const authorization =
    await getAuthorizationHeader(request);

  if (!authorization) {
    throw new Error(
      'Missing authorization header.',
    );
  }

  if (!authorization.startsWith('Bearer ')) {
    throw new Error(
      'Invalid authorization header.',
    );
  }

  const idToken = authorization
    .slice('Bearer '.length)
    .trim();

  if (!idToken) {
    throw new Error(
      'Missing Firebase ID token.',
    );
  }

  let decodedToken;

  try {
    decodedToken = await adminAuth.verifyIdToken(idToken);
  } catch (error) {
    console.error(
      'Firebase ID token verification failed:',
      error,
    );

    throw new Error(
      'Invalid or expired Firebase ID token.',
    );
  }

  if (decodedToken.uid !== SUPER_ADMIN_UID) {
    throw new Error(
      'Super Admin access denied.',
    );
  }

  return decodedToken;
}
