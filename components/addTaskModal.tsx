import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { ManualTask } from '../src/lib/planner';

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (task: ManualTask) => Promise<void>;
}

const durations = [30, 60, 90, 120] as const;
const priorities: ManualTask['importance'][] = ['HIGH', 'MEDIUM', 'LOW'];

export default function AddTaskModal({
  visible,
  onClose,
  onSubmit,
}: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState<(typeof durations)[number]>(60);
  const [importance, setImportance] =
    useState<ManualTask['importance']>('MEDIUM');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    const cleanTitle = title.trim();
    if (!cleanTitle || submitting) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: cleanTitle,
        estDurationMinutes: duration,
        importance,
      });
      setTitle('');
      setDuration(60);
      setImportance('MEDIUM');
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Add a task</Text>
          <Text style={styles.subtitle}>
            Momentum will fit it into the best available time today.
          </Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What needs to get done?"
            placeholderTextColor="#9CA3AF"
            autoFocus
            maxLength={180}
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={() => void handleSubmit()}
          />

          <Text style={styles.label}>ESTIMATED TIME</Text>
          <View style={styles.options}>
            {durations.map((option) => (
              <Pressable
                key={option}
                onPress={() => setDuration(option)}
                style={[
                  styles.option,
                  duration === option && styles.optionSelected,
                ]}>
                <Text
                  style={[
                    styles.optionText,
                    duration === option && styles.optionTextSelected,
                  ]}>
                  {option} min
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>PRIORITY</Text>
          <View style={styles.options}>
            {priorities.map((option) => (
              <Pressable
                key={option}
                onPress={() => setImportance(option)}
                style={[
                  styles.option,
                  importance === option && styles.optionSelected,
                ]}>
                <Text
                  style={[
                    styles.optionText,
                    importance === option && styles.optionTextSelected,
                  ]}>
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add task to planner"
            disabled={!title.trim() || submitting}
            onPress={() => void handleSubmit()}
            style={({ pressed }) => [
              styles.submit,
              (!title.trim() || submitting) && styles.submitDisabled,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.submitText}>
              {submitting ? 'Adding...' : 'Add to today'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    padding: 20,
    paddingBottom: 34,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 6, color: '#6B7280', fontSize: 14, lineHeight: 20 },
  input: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 54,
    fontSize: 16,
    color: '#111827',
  },
  label: {
    marginTop: 20,
    marginBottom: 9,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#6B7280',
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minWidth: 74,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  optionSelected: { backgroundColor: '#DBEAFE' },
  optionText: { color: '#4B5563', fontWeight: '700', textAlign: 'center' },
  optionTextSelected: { color: '#1D4ED8' },
  submit: {
    height: 54,
    marginTop: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
  },
  submitDisabled: { backgroundColor: '#93C5FD' },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  pressed: { opacity: 0.86 },
});
