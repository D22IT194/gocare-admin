import { getStorage } from "firebase-admin/storage";
import { adminApp } from "./app";

const bucketName =
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
  process.env.FIREBASE_STORAGE_BUCKET;

export const adminStorage = getStorage(adminApp);

export const adminBucket = bucketName
  ? adminStorage.bucket(bucketName)
  : adminStorage.bucket();
