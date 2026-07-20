import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AddTaskModal from '../../components/addTaskModal';
import AlertBanner from '../../components/alertBanner';
import AIInsightCard from '../../components/briefingCard';
import FloatingActionButton from '../../components/floatingActionButton';
import Greeting from '../../components/greeting';
import Header from '../../components/Header';
import LoadingCard from '../../components/loading';
import SyncStatus from '../../components/syncStatus';
import Timeline from '../../components/timeline';
import type { TimelineItemProps } from '../../components/timeLineItem';
import { logout } from '../lib/auth';
import { auth } from '../lib/firebase';
import {
  getTodayPlanner,
  type ManualTask,
  type PlannerResponse,
  type PlannerTask,
  syncPlanner,
} from '../lib/planner';

function taskToTimelineItem(task: PlannerTask): TimelineItemProps {
  const start = new Date(task.startTime);
  const time = Number.isNaN(start.getTime())
    ? task.startTime
    : start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return {
    time,
    title: task.title,
    priority: `${task.priority} PRIORITY`,
    isHighlighted: task.priority === 'HIGH',
  };
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState(auth.currentUser);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [isAddTaskVisible, setIsAddTaskVisible] = useState(false);
  const [summary, setSummary] = useState('Preparing your day...');
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [manualTasks, setManualTasks] = useState<ManualTask[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [calendarSynced, setCalendarSynced] = useState(false);

  useEffect(() => auth.onAuthStateChanged(setUser), []);

  useEffect(() => {
    if (user) void buildPlan([]);
    // The initial plan should run once after a session is available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const timelineItems = useMemo(() => tasks.map(taskToTimelineItem), [tasks]);
  const canSync = tasks.some((task) => task.source !== 'CALENDAR_FIXED');

  async function buildPlan(nextManualTasks: ManualTask[]) {
    setLoading(true);
    setError(null);
    setCalendarSynced(false);

    try {
      const planner = await getTodayPlanner(nextManualTasks);
      applyPlan(planner);
    } catch (requestError) {
      setTasks([]);
      setSummary('Your schedule is not available right now.');
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function applyPlan(planner: PlannerResponse) {
    setSummary(planner.daySummary);
    setTasks(planner.tasks);
  }

  async function handleAddTask(task: ManualTask) {
    const nextManualTasks = [...manualTasks, task];
    setManualTasks(nextManualTasks);
    await buildPlan(nextManualTasks);
  }

  function handleSync() {
    const tasksToSync = tasks.filter((task) => task.source !== 'CALENDAR_FIXED');
    if (!tasksToSync.length || syncing) return;

    Alert.alert(
      'Add to Google Calendar?',
      `${tasksToSync.length} planned task${tasksToSync.length === 1 ? '' : 's'} will be added to your primary calendar.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add tasks',
          onPress: () => void syncToCalendar(tasksToSync),
        },
      ],
    );
  }

  async function syncToCalendar(tasksToSync: PlannerTask[]) {
    setSyncing(true);
    setError(null);

    try {
      await syncPlanner(tasksToSync);
      setCalendarSynced(true);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSyncing(false);
    }
  }

  async function handleSignOut() {
    try {
      await logout();
      router.replace('/');
    } catch (signOutError) {
      Alert.alert('Could not sign out', errorMessage(signOutError));
    }
  }

  if (!user) return <Redirect href="/" />;

  const status = error
    ? 'error'
    : loading || syncing
      ? 'planning'
      : calendarSynced
        ? 'synced'
        : 'ready';

  return (
    <SafeAreaView style={styles.container}>
      <Header statusText="Sign out" onSignOut={() => void handleSignOut()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Greeting name={user.displayName?.split(' ')[0] || 'there'} />

        {error ? (
          <View>
            <AlertBanner
              tone="warning"
              title="Planner needs attention"
              subtitle={error}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => void buildPlan(manualTasks)}
              style={styles.retryButton}>
              <Ionicons name="refresh-outline" size={16} color="#1D4ED8" />
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <AlertBanner
            title="Momentum AI"
            subtitle={
              calendarSynced
                ? 'Your approved tasks are in Google Calendar.'
                : 'Your plan balances calendar commitments and priorities.'
            }
          />
        )}

        <SyncStatus state={status} />

        {loading ? (
          <LoadingCard text="Building your personalized plan..." />
        ) : tasks.length ? (
          <>
            <AIInsightCard summary={summary} />

            <View style={styles.section}>
              <Ionicons name="calendar-outline" size={20} color="#111" />
              <Text style={styles.title}>TODAY&apos;S TIMELINE</Text>
            </View>

            <Timeline events={timelineItems} />

            {canSync ? (
              <Pressable
                accessibilityRole="button"
                disabled={syncing}
                onPress={handleSync}
                style={({ pressed }) => [
                  styles.syncButton,
                  syncing && styles.syncButtonDisabled,
                  pressed && !syncing && styles.pressed,
                ]}>
                <Ionicons
                  name={calendarSynced ? 'checkmark-circle' : 'calendar-outline'}
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.syncButtonText}>
                  {syncing
                    ? 'Adding to Calendar...'
                    : calendarSynced
                      ? 'Calendar updated'
                      : 'Add plan to Google Calendar'}
                </Text>
              </Pressable>
            ) : null}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="today-outline" size={38} color="#2563EB" />
            <Text style={styles.emptyTitle}>Your calendar is clear</Text>
            <Text style={styles.emptyText}>
              Add a task and Momentum will build a focused plan around it.
            </Text>
          </View>
        )}
      </ScrollView>

      <FloatingActionButton
        title="Add Task"
        onPress={() => setIsAddTaskVisible(true)}
        disabled={loading || syncing}
      />

      <AddTaskModal
        visible={isAddTaskVisible}
        onClose={() => setIsAddTaskVisible(false)}
        onSubmit={handleAddTask}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: { paddingHorizontal: 20, paddingBottom: 140 },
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
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  retryText: { fontSize: 14, fontWeight: '800', color: '#1D4ED8' },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingVertical: 54,
  },
  emptyTitle: {
    marginTop: 16,
    color: '#111827',
    fontSize: 19,
    fontWeight: '800',
  },
  emptyText: {
    marginTop: 8,
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 20,
  },
  syncButton: {
    minHeight: 52,
    marginTop: 10,
    paddingHorizontal: 18,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#2563EB',
  },
  syncButtonDisabled: { backgroundColor: '#93C5FD' },
  syncButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.85 },
});
