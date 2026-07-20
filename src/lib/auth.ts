import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  User,
} from 'firebase/auth';

import { auth } from './firebase';
import { apiRequest } from './api';
import { googleWebClientId } from './config';

let isConfigured = false;

export function configureGoogleSignIn() {
  if (isConfigured) return;

  GoogleSignin.configure({
    webClientId: googleWebClientId,
    offlineAccess: true,
    forceCodeForRefreshToken: true,

    scopes: [
      'openid',
      'email',
      'profile',
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/gmail.readonly',
    ],
  });
  isConfigured = true;
}

export async function signInWithGoogle(): Promise<User> {
  await GoogleSignin.hasPlayServices({
    showPlayServicesUpdateDialog: true,
  });

  const response = await GoogleSignin.signIn();

  if (response.type !== 'success') {
    throw new Error('Google sign-in was cancelled.');
  }

  const idToken = response.data.idToken;
  const serverAuthCode = response.data.serverAuthCode;

  if (!idToken) {
    throw new Error('Google ID Token not found.');
  }

  if (!serverAuthCode) {
    throw new Error(
      'Server Auth Code not returned. Check offlineAccess and your Web Client ID.',
    );
  }

  const credential = GoogleAuthProvider.credential(idToken);
  const userCredential = await signInWithCredential(auth, credential);

  try {
    await apiRequest<{ success: true }>('/api/auth/google-exchange', {
      method: 'POST',
      body: { serverAuthCode },
    });
  } catch (error) {
    await signOut(auth);
    await GoogleSignin.signOut().catch(() => null);
    throw error;
  }

  return userCredential.user;
}

export async function logout() {
  await GoogleSignin.signOut().catch(() => null);
  await signOut(auth);
}

export function getCurrentUser() {
  return auth.currentUser;
}
