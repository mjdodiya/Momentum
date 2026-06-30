import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import GoogleAuthButton from '../../components/googleAuthButton';
import { auth } from '../lib/firebase';

export default function Index() {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setSignedIn(!!user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />
        <Text style={styles.loadingText}>Preparing Momentum...</Text>
      </SafeAreaView>
    );
  }

  if (signedIn) {
    return <Redirect href="../home" />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        <Text style={styles.logo}>⚡</Text>

        <Text style={styles.title}>Momentum</Text>

        <Text style={styles.subtitle}>Your AI executive assistant.</Text>

        <Text style={styles.description}>
          Connect your Google account to let Momentum organize your Calendar,
          Gmail and daily priorities automatically.
        </Text>

        <View style={styles.buttonContainer}>
          <GoogleAuthButton />
        </View>

        <Text style={styles.footer}>
          By continuing you authorize access to Google Calendar and Gmail for AI
          scheduling.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },

  loadingText: {
    marginTop: 16,
    color: '#666',
    fontSize: 16,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },

  logo: {
    fontSize: 72,
    textAlign: 'center',
    marginBottom: 12,
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
    color: '#111827',
  },

  subtitle: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 18,
    color: '#2563EB',
    fontWeight: '600',
  },

  description: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 24,
  },

  buttonContainer: {
    marginTop: 50,
  },

  footer: {
    marginTop: 30,
    textAlign: 'center',
    fontSize: 13,
    color: '#9CA3AF',
    lineHeight: 20,
  },
});
