import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { firebaseAuth, firestore } from '@/lib/firebase';

export type AdminProfileData = {
  displayName?: string;
  email?: string;
  photoURL?: string;
  phoneNumber?: string;
  bio?: string;
  role?: string;
  updatedAt?: string;
};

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

// ============================================================
// UPDATE ADMIN PROFILE
// ============================================================

export async function updateAdminProfile(data: {
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  bio?: string;
}) {
  const user = firebaseAuth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to update your profile.');
  }

  // 1. Update Firebase Auth User
  await updateProfile(user, {
    displayName: data.displayName?.trim() || user.displayName,
    photoURL: data.photoURL?.trim() || user.photoURL,
  });

  // 2. Persist extended profile in Firestore
  try {
    const profileRef = doc(firestore, 'admin_settings', 'profile');
    await setDoc(
      profileRef,
      {
        displayName: data.displayName?.trim() || user.displayName,
        photoURL: data.photoURL?.trim() || user.photoURL,
        phoneNumber: data.phoneNumber?.trim() || '',
        bio: data.bio?.trim() || '',
        email: user.email,
        uid: user.uid,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
  } catch (err) {
    console.warn('Firestore profile sync skipped:', err);
  }

  return user;
}

// ============================================================
// GET EXTENDED ADMIN PROFILE
// ============================================================

export async function getAdminProfileData(): Promise<AdminProfileData> {
  const user = firebaseAuth.currentUser;
  const defaults: AdminProfileData = {
    displayName: user?.displayName ?? '',
    email: user?.email ?? '',
    photoURL: user?.photoURL ?? '',
    phoneNumber: '',
    bio: '',
    role: 'Super Admin',
  };

  try {
    const profileRef = doc(firestore, 'admin_settings', 'profile');
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        ...defaults,
        displayName: data.displayName || defaults.displayName,
        photoURL: data.photoURL || defaults.photoURL,
        phoneNumber: data.phoneNumber || '',
        bio: data.bio || '',
      };
    }
  } catch (err) {
    console.warn('Unable to load extended profile from Firestore:', err);
  }

  return defaults;
}

// ============================================================
// CHANGE ADMIN PASSWORD
// ============================================================

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
) {
  const user = firebaseAuth.currentUser;
  if (!user || !user.email) {
    throw new Error('You must be signed in to change your password.');
  }

  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters long.');
  }

  // Re-authenticate to ensure security
  const credential = EmailAuthProvider.credential(
    user.email,
    currentPassword,
  );

  await reauthenticateWithCredential(user, credential);

  // Update password
  await updatePassword(user, newPassword);
}
