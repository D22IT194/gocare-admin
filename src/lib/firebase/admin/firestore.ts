// // import {
// //   getFirestore,
// // } from 'firebase-admin/firestore';

// // import { adminApp } from './app';

// // export const adminDb =
// //   getFirestore(adminApp);


// import {
//   getApps,
//   initializeApp,
//   cert,
//   type App,
// } from 'firebase-admin/app';

// import {
//   getFirestore,
//   type Firestore,
// } from 'firebase-admin/firestore';

// // ============================================================
// // FIREBASE ADMIN APP
// // ============================================================

// function getAdminApp(): App {
//   const existingApp =
//     getApps()[0];

//   if (existingApp) {
//     return existingApp;
//   }

//   const projectId =
//     process.env.FIREBASE_PROJECT_ID;

//   const clientEmail =
//     process.env.FIREBASE_CLIENT_EMAIL;

//   const privateKey =
//     process.env.FIREBASE_PRIVATE_KEY?.replace(
//       /\\n/g,
//       '\n',
//     );

//   if (
//     !projectId ||
//     !clientEmail ||
//     !privateKey
//   ) {
//     throw new Error(
//       'Firebase Admin credentials are not configured.',
//     );
//   }

//   return initializeApp({
//     credential: cert({
//       projectId,
//       clientEmail,
//       privateKey,
//     }),
//   });
// }

// // ============================================================
// // FIRESTORE
// // ============================================================

// export function getAdminFirestore(): Firestore {
//   const app =
//     getAdminApp();

//   return getFirestore(app);
// }

// // ============================================================
// // BACKWARD COMPATIBILITY
// // ============================================================

// export const adminDb =
//   getAdminFirestore();


import {
  getFirestore,
  type Firestore,
} from 'firebase-admin/firestore';

import {
  adminApp,
} from './app';

// ============================================================
// FIRESTORE
// ============================================================

export function getAdminFirestore(): Firestore {
  const db = getFirestore(adminApp);

  if (!db || typeof db.collection !== 'function') {
    throw new Error(
      'Firestore Admin is not initialized.',
    );
  }

  return db;
}

// ============================================================
// BACKWARD COMPATIBILITY
// ============================================================

export const adminDb =
  getAdminFirestore();