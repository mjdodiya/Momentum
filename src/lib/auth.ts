import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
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

function formatGoogleSignInError(error: unknown): Error {
  const code = isErrorWithCode(error) ? error.code : undefined;
  const message = error instanceof Error ? error.message : '';
  const isDeveloperError =
    code === '10' ||
    code === 'DEVELOPER_ERROR' ||
    /DEVELOPER_ERROR|code\s*[:=]?\s*10/i.test(message);

  if (isDeveloperError) {
    return new Error(
      'Google Sign-In is not configured for this app build. Register the Android package and this build’s SHA-1 certificate in Firebase, download a new google-services.json, then rebuild the app.',
    );
  }

  if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    return new Error(
      'Google Play services is unavailable or out of date on this device. Update it and try again.',
    );
  }

  if (code === statusCodes.IN_PROGRESS) {
    return new Error('A Google sign-in request is already in progress.');
  }

  return error instanceof Error
    ? error
    : new Error('Unable to sign in with Google.');
}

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
  let response;

  try {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });
    response = await GoogleSignin.signIn();
  } catch (error) {
    throw formatGoogleSignInError(error);
  }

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
  let userCredential;

  try {
    userCredential = await signInWithCredential(auth, credential);
  } catch {
    throw new Error(
      'Firebase rejected the Google credential. Use the Web OAuth client from the same Firebase project as this Android app.',
    );
  }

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
