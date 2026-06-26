import { Ionicons } from '@react-native-vector-icons/Ionicons';
import { Dimensions, StyleSheet, Text, TouchableOpacity } from 'react-native';

const { width } = Dimensions.get('window');

interface GoogleAuthButtonProps {
  onPress: () => void;
}

export default function GoogleAuthButton({ onPress }: GoogleAuthButtonProps) {
  return (
    <TouchableOpacity
      style={styles.button}
      activeOpacity={0.8}
      onPress={onPress}>
      <Ionicons
        name="logo-google"
        size={22}
        color="#000"
        style={styles.icon}
      />
      <Text style={styles.text}>Continue with Gmail</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // ... (keep the same styles from previous GoogleAuthButton)
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    width: width - 48,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  icon: {
    marginRight: 12,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#121212',
  },
});
