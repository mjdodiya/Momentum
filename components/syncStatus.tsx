import { Ionicons } from '@react-native-vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

export default function SyncStatus() {
  return (
    <View style={styles.syncBar}>
      <Ionicons
        name="cloud-outline"
        size={14}
        color="#A0AEC0"
        style={{ marginRight: 6 }}
      />
      <Text style={styles.syncText}>SYNCING LIVE: </Text>
      <Ionicons
        name="phone-portrait-outline"
        size={12}
        color="#A0AEC0"
      />
      <Text style={styles.syncDevice}> IPHONE, </Text>
      <Ionicons
        name="desktop-outline"
        size={12}
        color="#A0AEC0"
      />
      <Text style={styles.syncDevice}> MAC, TABLET</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // ... (keep the same styles from previous SyncStatus)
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
    color: '#A0AEC0',
  },
  syncDevice: {
    fontSize: 10,
    fontWeight: '700',
    color: '#A0AEC0',
  },
});
