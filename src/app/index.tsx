import { Ionicons } from '@react-native-vector-icons/Ionicons';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

// Import our modular components
import Header from '../../components/Header';
import AlertBanner from '../../components/alertBanner';
import FloatingActionButton from '../../components/floatingActionButton';
import SyncStatus from '../../components/syncStatus';
import TimelineItem, { TimelineItemProps } from '../../components/timeLineItem';

// Sample data for the timeline
const agendaData: TimelineItemProps[] = [
  {
    time: '09:00 AM',
    title: 'Team Coffee Chit-Chat',
    priority: 'LOW PRIORITY',
  },
  {
    time: '10:30 AM',
    title: 'Marketing Alignment Sync',
    priority: 'LOW PRIORITY',
  },
  {
    time: '01:00 PM',
    title: 'Final Project Review',
    priority: 'HIGH PRIORITY',
    isHighlighted: true,
  },
  { time: '03:00 PM', title: 'Submit Hackathon Build', priority: 'CRITICAL' },
];

export default function DashboardScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Top Navigation & Status */}
      <Header statusText="All Clear" />

      {/* 2. Scrollable Content Area */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Urgent Alerts */}
        <AlertBanner
          title="Vibe2Ship Hackathon"
          subtitle="Project Submission"
        />

        {/* Device Sync Status */}
        <SyncStatus />

        {/* Agenda Section Header */}
        <View style={styles.sectionHeader}>
          <Ionicons
            name="calendar-outline"
            size={18}
            color="#121212"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.sectionTitle}>TODAY'S AGENDA</Text>
        </View>

        {/* 3. Timeline Items Rendering */}
        <View style={styles.timelineContainer}>
          {agendaData.map((item, index) => (
            <TimelineItem
              key={index}
              time={item.time}
              title={item.title}
              priority={item.priority}
              isHighlighted={item.isHighlighted}
              isLast={index === agendaData.length - 1} // Removes the trailing line on the last item
            />
          ))}
        </View>
      </ScrollView>

      {/* 4. Fixed Floating Action Button */}
      <FloatingActionButton
        title="Scan & Run Rescue Agent"
        onPress={() => console.log('Activating AI Rescue Agent...')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    paddingHorizontal: 20,
    // Add bottom padding so the last timeline item isn't hidden behind the floating button
    paddingBottom: 120,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#121212',
    letterSpacing: 0.5,
  },
  timelineContainer: {
    width: '100%',
  },
});
