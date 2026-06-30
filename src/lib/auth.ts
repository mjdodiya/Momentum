import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  User,
} from 'firebase/auth';

import { auth } from './firebase';

const BACKEND_URL = 'http://192.168.1.6:4000';

export function configureGoogleSignIn() {
  console.log('Configuring Google Sign-In...');
  GoogleSignin.configure({
    webClientId:
      '374959073308-ng2r9v5d90tqc9oqafhavffi9m6majf1.apps.googleusercontent.com',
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
}

export async function signInWithGoogle(): Promise<User> {
  await GoogleSignin.hasPlayServices({
    showPlayServicesUpdateDialog: true,
  });

  const response = await GoogleSignin.signIn();

  const idToken = response.data?.idToken;
  const serverAuthCode = response.data?.serverAuthCode;

  if (!idToken) {
    throw new Error('Google ID Token not found.');
  }

  if (!serverAuthCode) {
    throw new Error(
      'Server Auth Code not returned. Check offlineAccess and your Web Client ID.',
    );
  }

  // Firebase Login
  const credential = GoogleAuthProvider.credential(idToken);
  const userCredential = await signInWithCredential(auth, credential);

  // Firebase ID Token
  const firebaseToken = await userCredential.user.getIdToken();

  // Backend Exchange
  const exchange = await fetch(`${BACKEND_URL}/api/auth/google-exchange`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${firebaseToken}`,
    },
    body: JSON.stringify({
      serverAuthCode,
    }),
  });

  if (!exchange.ok) {
    const error = await exchange.text();
    throw new Error(error);
  }

  return userCredential.user;
}

export async function logout() {
  await GoogleSignin.signOut();
  await signOut(auth);
}

export function getCurrentUser() {
  return auth.currentUser;
}
