import { Feather, MaterialCommunityIcons } from '@react-native-vector-icons';
import { StyleSheet, Text, View } from 'react-native';

interface HeaderProps {
  statusText?: string;
}

export default function Header({ statusText = 'All Clear' }: HeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="sparkles"
            size={18}
            color="#FFF"
          />
        </View>
        <Text style={styles.headerTitle}>Life Saver</Text>
      </View>
      <View style={styles.statusBadge}>
        <Feather
          name="check-circle"
          size={14}
          color="#0F766E"
          style={{ marginRight: 4 }}
        />
        <Text style={styles.statusText}>{statusText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    backgroundColor: '#121212',
    padding: 6,
    borderRadius: 8,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#121212',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F766E',
  },
});
