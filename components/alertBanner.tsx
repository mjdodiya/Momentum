import { Ionicons } from '@react-native-vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

interface AlertBannerProps {
  title: string;
  subtitle: string;
}

export default function AlertBanner({ title, subtitle }: AlertBannerProps) {
  return (
    <View style={styles.alertBanner}>
      <View style={styles.alertIconContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={26}
          color="#EF4444"
        />
      </View>
      <View style={styles.alertTextContainer}>
        <Text style={styles.alertTitle}>{title}</Text>
        <Text style={styles.alertSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // ... (keep the same styles from previous AlertBanner)
  alertBanner: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  alertIconContainer: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    marginRight: 14,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#121212',
  },
  alertSubtitle: {
    fontSize: 14,
    color: '#4A5568',
    marginTop: 2,
  },
});
