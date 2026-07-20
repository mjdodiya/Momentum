import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

import { firebaseConfig } from './config';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// getAuth selects Firebase's platform-specific persistence implementation.
export const auth = getAuth(app);
