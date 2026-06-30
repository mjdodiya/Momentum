import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { configureGoogleSignIn } from '../lib/auth';

export default function RootLayout() {
  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
