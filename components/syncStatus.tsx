import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, View } from 'react-native';

interface SyncStatusProps {
  state: 'ready' | 'planning' | 'synced' | 'error';
}

const content = {
  ready: { icon: 'cloud-done-outline' as const, label: 'GOOGLE CONNECTED', color: '#0F766E' },
  planning: { icon: 'sync-outline' as const, label: 'BUILDING YOUR PLAN', color: '#2563EB' },
  synced: { icon: 'checkmark-circle-outline' as const, label: 'CALENDAR UPDATED', color: '#0F766E' },
  error: { icon: 'cloud-offline-outline' as const, label: 'CONNECTION NEEDS ATTENTION', color: '#B45309' },
};

export default function SyncStatus({ state }: SyncStatusProps) {
  const { icon, label, color } = content[state];

  return (
    <View style={styles.syncBar}>
      <Ionicons
        name={icon}
        size={14}
        color={color}
        style={{ marginRight: 6 }}
      />
      <Text style={[styles.syncText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  syncBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 10,
    paddingVertical: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  syncText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
