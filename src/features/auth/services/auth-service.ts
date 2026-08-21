import {
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import { firebaseAuth } from '@/lib/firebase';

export async function loginAdmin(
  email: string,
  password: string,
) {
  const credential =
    await signInWithEmailAndPassword(
      firebaseAuth,
      email,
      password,
    );

  return credential.user;
}

export async function logoutAdmin() {
  await signOut(firebaseAuth);
}
