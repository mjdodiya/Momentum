import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, View } from 'react-native';

interface AIInsightProps {
  summary: string;
}

export default function AIInsight({ summary }: AIInsightProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name="sparkles"
          size={18}
          color="#4F46E5"
        />

        <Text style={styles.title}>AI Insight</Text>
      </View>

      <Text style={styles.summary}>{summary}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,

    borderWidth: 1,
    borderColor: '#ECECEC',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  title: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
    color: '#121212',
  },

  summary: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
});
