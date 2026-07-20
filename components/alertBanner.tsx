import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, View } from 'react-native';

interface AlertBannerProps {
  title: string;
  subtitle: string;
  tone?: 'info' | 'warning';
}

export default function AlertBanner({
  title,
  subtitle,
  tone = 'info',
}: AlertBannerProps) {
  const isWarning = tone === 'warning';

  return (
    <View style={styles.alertBanner}>
      <View style={styles.alertIconContainer}>
        <Ionicons
          name={isWarning ? 'alert-circle-outline' : 'sparkles-outline'}
          size={26}
          color={isWarning ? '#B45309' : '#2563EB'}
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
    backgroundColor: '#DBEAFE',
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
