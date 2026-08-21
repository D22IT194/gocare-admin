'use client';

import {
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';

import {
  firebaseStorage,
} from './storage';

export async function uploadImage(
  file: File,
  folder: string,
) {
  if (!file) {
    throw new Error(
      'Image file is required.',
    );
  }

  if (
    !file.type.startsWith(
      'image/',
    )
  ) {
    throw new Error(
      'Only image files are allowed.',
    );
  }

  const extension =
    file.name
      .split('.')
      .pop()
      ?.toLowerCase() ?? 'jpg';

  const fileName =
    `${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const storageRef =
    ref(
      firebaseStorage,
      `${folder}/${fileName}`,
    );

  await uploadBytes(
    storageRef,
    file,
  );

  return getDownloadURL(
    storageRef,
  );
}