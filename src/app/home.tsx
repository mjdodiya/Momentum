import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import Header from '../../components/Header';
import AlertBanner from '../../components/alertBanner';
import AIInsightCard from '../../components/briefingCard';
import FloatingActionButton from '../../components/floatingActionButton';
import Greeting from '../../components/greeting';
import LoadingCard from '../../components/loading';
import SyncStatus from '../../components/syncStatus';
import Timeline from '../../components/timeline';

import { auth } from '../lib/firebase';

import type { TimelineItemProps } from '../../components/timeLineItem';

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState('Preparing your day...');

  const [events, setEvents] = useState<TimelineItemProps[]>([]);

  useEffect(() => {
    loadPlanner();
  }, []);

  async function loadPlanner() {
    try {
      const user = auth.currentUser;

      if (!user) return;

      /**
       * TODO
       *
       * Replace this with:
       *
       * const planner = await getTodayPlanner();
       *
       */

      setTimeout(() => {
        setSummary(
          'Focus on your highest-impact task before lunch. Two meetings are already scheduled.',
        );

        setEvents([
          {
            time: '09:00',
            title: 'Marketing Sync',
            priority: 'HIGH PRIORITY',
          },
          {
            time: '11:00',
            title: 'Hackathon Planning',
            priority: 'CRITICAL',
            isHighlighted: true,
          },
          {
            time: '14:00',
            title: 'Gym',
            priority: 'LOW PRIORITY',
          },
        ]);

        setLoading(false);
      }, 1200);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header statusText="Connected" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Greeting />

        <AlertBanner
          title="Momentum AI"
          subtitle="Your planner is ready."
        />

        <SyncStatus />

        {loading ? (
          <LoadingCard />
        ) : (
          <>
            <AIInsightCard summary={summary} />

            <View style={styles.section}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color="#111"
              />

              <Text style={styles.title}>TODAY'S TIMELINE</Text>
            </View>

            <Timeline events={events} />
          </>
        )}
      </ScrollView>

      <FloatingActionButton
        title="Add Task"
        onPress={() => {}}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 140,
  },

  section: {
    marginTop: 28,
    marginBottom: 16,

    flexDirection: 'row',
    alignItems: 'center',
  },

  title: {
    marginLeft: 8,

    fontWeight: '800',

    fontSize: 14,

    color: '#111',

    letterSpacing: 0.5,
  },
});
