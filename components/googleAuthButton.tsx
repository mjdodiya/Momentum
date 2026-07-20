import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { signInWithGoogle } from '../src/lib/auth';

const { width } = Dimensions.get('window');

export default function GoogleAuthButton() {
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handlePress = async () => {
    if (isSigningIn) return;

    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (message !== 'Google sign-in was cancelled.') {
        Alert.alert('Sign-in unavailable', message);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <TouchableOpacity
      style={styles.button}
      activeOpacity={0.85}
      onPress={() => void handlePress()}
      disabled={isSigningIn}
      accessibilityRole="button"
      accessibilityLabel="Continue with Google">
      <Ionicons
        name="logo-google"
        size={22}
        color="#EA4335"
        style={styles.icon}
      />

      <Text style={styles.text}>
        {isSigningIn ? 'Connecting...' : 'Continue with Google'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: width - 48,
    height: 56,

    alignSelf: 'center',

    backgroundColor: '#FFFFFF',

    borderRadius: 28,

    borderWidth: 1,
    borderColor: '#E5E7EB',

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,

    elevation: 3,
  },

  icon: {
    marginRight: 12,
  },

  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});
