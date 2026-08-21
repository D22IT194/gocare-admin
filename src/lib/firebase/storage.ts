'use client';

import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
  deleteObject,
} from 'firebase/storage';

import {
  firebaseApp,
} from './client';

// ============================================================
// FIREBASE STORAGE INSTANCE
// ============================================================

export const firebaseStorage =
  getStorage(firebaseApp);

// ============================================================
// UPLOAD MEDICINE IMAGE
// ============================================================

export async function uploadMedicineImage(
  file: File,
  medicineId: string,
): Promise<string> {
  const extension =
    file.name
      .split('.')
      .pop()
      ?.toLowerCase() ?? 'jpg';

  const storageRef = ref(
    firebaseStorage,
    `medicines/${medicineId}/image.${extension}`,
  );

  await uploadBytes(
    storageRef,
    file,
    {
      contentType: file.type,
    },
  );

  return getDownloadURL(
    storageRef,
  );
}

// ============================================================
// DELETE MEDICINE IMAGE
// ============================================================

export async function deleteMedicineImage(
  medicineId: string,
  extension = 'jpg',
): Promise<void> {
  try {
    const storageRef = ref(
      firebaseStorage,
      `medicines/${medicineId}/image.${extension}`,
    );

    await deleteObject(
      storageRef,
    );
  } catch (error) {
    console.warn(
      'Medicine image deletion skipped:',
      error,
    );
  }
}