'use client';

import {
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';

import { firebaseAuth } from './auth';
import { firebaseStorage } from './storage';

async function uploadViaServer(
  file: File,
  folder: string,
): Promise<string> {
  const user = firebaseAuth.currentUser;
  if (!user) {
    throw new Error('You are not authenticated.');
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  const json = await res.json();
  if (!json?.success || !json?.url) {
    throw new Error(json?.message ?? 'Upload failed.');
  }

  return json.url;
}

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

  try {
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

    return await getDownloadURL(
      storageRef,
    );
  } catch (clientError) {
    console.warn(
      'Client-side storage upload failed. Falling back to server-side admin upload...',
      clientError,
    );
    return uploadViaServer(file, folder);
  }
}