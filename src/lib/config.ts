function requiredPublicEnvironmentVariable(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const firebaseConfig = {
  apiKey: requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_FIREBASE_API_KEY',
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  ),
  authDomain: requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  ),
  projectId: requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  ),
  storageBucket: requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  ),
  messagingSenderId: requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  ),
  appId: requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_FIREBASE_APP_ID',
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  ),
};

export const googleWebClientId = requiredPublicEnvironmentVariable(
  'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
);

export function getApiUrl() {
  const value = requiredPublicEnvironmentVariable(
    'EXPO_PUBLIC_API_URL',
    process.env.EXPO_PUBLIC_API_URL,
  ).replace(/\/$/, '');

  if (!/^https?:\/\//i.test(value)) {
    throw new Error('EXPO_PUBLIC_API_URL must start with http:// or https://');
  }

  return value;
}
