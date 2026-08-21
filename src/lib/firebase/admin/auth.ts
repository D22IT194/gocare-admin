import {
  getAuth,
} from 'firebase-admin/auth';

import { adminApp } from './app';

export const adminAuth =
  getAuth(adminApp);