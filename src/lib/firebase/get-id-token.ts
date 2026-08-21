// 'use client';

// import { firebaseAuth } from '@/lib/firebase/auth';

// export async function getIdToken(): Promise<string> {
//   const user = firebaseAuth.currentUser;

//   if (!user) {
//     throw new Error(
//       'User is not authenticated.',
//     );
//   }

//   return user.getIdToken();
// }


'use client';

import {
  firebaseAuth,
} from '@/lib/firebase/auth';

export async function getIdToken(): Promise<string> {
  const user =
    firebaseAuth.currentUser;

  if (!user) {
    throw new Error(
      'User is not authenticated.',
    );
  }

  const token =
    await user.getIdToken();

  if (!token) {
    throw new Error(
      'Unable to obtain Firebase ID token.',
    );
  }

  return token;
}