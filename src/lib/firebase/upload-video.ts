"use client";

import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { firebaseStorage } from "./storage";

export async function uploadVideo(file: File, folder: string) {
  if (!file) {
    throw new Error("Video file is required.");
  }

  if (!file.type.startsWith("video/")) {
    throw new Error("Only video files are allowed.");
  }

  const extension =
    file.name.split(".").pop()?.toLowerCase() ?? "mp4";

  const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const storageRef = ref(firebaseStorage, `${folder}/${fileName}`);

  await uploadBytes(storageRef, file);

  return getDownloadURL(storageRef);
}
