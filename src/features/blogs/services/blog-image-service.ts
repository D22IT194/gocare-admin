'use client';

import {
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';

import {
  firebaseStorage,
} from '@/lib/firebase/storage';

export async function uploadBlogImage(
  file: File,
): Promise<string> {
  if (!file) {
    throw new Error(
      'Please select an image.',
    );
  }

  // ============================================================
  // VALIDATE TYPE
  // ============================================================

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  if (
    !allowedTypes.includes(
      file.type,
    )
  ) {
    throw new Error(
      'Only JPG, PNG and WebP images are allowed.',
    );
  }

  // ============================================================
  // VALIDATE SIZE
  // ============================================================

  const maxSize =
    5 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      'Image size must be less than 5 MB.',
    );
  }

  // ============================================================
  // UNIQUE FILE NAME
  // ============================================================

  const extension =
    file.name
      .split('.')
      .pop()
      ?.toLowerCase() ??
    'jpg';

  const uniqueId =
    crypto.randomUUID();

  const storagePath =
    `blog-images/${uniqueId}/hero.${extension}`;

  // ============================================================
  // STORAGE REFERENCE
  // ============================================================

  const storageRef =
    ref(
      firebaseStorage,
      storagePath,
    );

  // ============================================================
  // UPLOAD
  // ============================================================

  await uploadBytes(
    storageRef,
    file,
    {
      contentType:
        file.type,
      cacheControl:
        'public,max-age=31536000',
    },
  );

  // ============================================================
  // DOWNLOAD URL
  // ============================================================

  return getDownloadURL(
    storageRef,
  );
}