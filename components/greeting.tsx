import { StyleSheet, Text, View } from 'react-native';

interface GreetingProps {
  name?: string;
}

export default function Greeting({ name = 'there' }: GreetingProps) {
  const hour = new Date().getHours();

  const greeting =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const date = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>{greeting}</Text>

      <Text style={styles.name}>{name}</Text>

      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    marginBottom: 24,
  },

  greeting: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },

  name: {
    fontSize: 30,
    fontWeight: '800',
    color: '#121212',
    marginTop: 4,
  },

  date: {
    marginTop: 6,
    fontSize: 14,
    color: '#9CA3AF',
  },
});
