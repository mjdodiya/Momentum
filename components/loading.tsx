import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

interface LoadingProps {
  text?: string;
}

export default function Loading({ text = 'Loading...' }: LoadingProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color="#4F46E5"
      />

      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },

  text: {
    marginTop: 14,
    fontSize: 15,
    color: '#6B7280',
  },
});
