/**
 * ==============================================================================
 * FUNGSI FILE: TaskForm.tsx
 * File ini digunakan untuk menyediakan komponen UI modular (Props and State).
 * 
 * IMPLEMENTASI MATERI KULIAH:
 * - 4. Props And State: Penerusan data via props & manajemen state lokal.
 * - 5. Navigasi: Expo Router rute file-based.
 * - 6. React Hooks: Penggunaan useState dan useEffect.
 * - 8. React Redux: useSelector & useDispatch untuk global state.
 * - 9. CRUD using API: Komunikasi endpoint backend (GET, POST, PATCH, DELETE).
 * - 10. Authentication & Authorization: Validasi token JWT & session.
 * ==============================================================================
 */
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import FormMessage from '../../../components/common/FormMessage';
import CustomInput from '../../../components/inputs/CustomInput';
import DateTimeField from '../../../components/inputs/DateTimeField';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import type { ReminderOption, Task, TaskInput } from '../../../types/models';
import { parseTaskDate, toISODate, toTimeString } from '../../../utils/date';
import { isRequired } from '../../../utils/formatters';
import ReminderPicker from './ReminderPicker';

type TaskFormProps = {
  initialValues?: Task;
  submitLabel?: string;
  onSubmit: (values: TaskInput) => void | Promise<void>;
};

/**
 * Shared form for Add Task and Edit Task so both screens stay identical.
 * Collects the product fields plus an optional local notification reminder.
 */
export default function TaskForm({
  initialValues,
  submitLabel = 'Save Task',
  onSubmit,
}: TaskFormProps) {
  const [subject, setSubject] = useState(initialValues?.subject || '');
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [deadline, setDeadline] = useState(
    initialValues?.date ? parseTaskDate(initialValues.date, initialValues.time) : new Date()
  );
  const [reminder, setReminder] = useState<ReminderOption>(() => {
    if (initialValues?.reminder === 'deadline') return 'twoDays';
    return initialValues?.reminder ?? 'threeDays';
  });
  const [errors, setErrors] = useState<{ subject?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (submitting) return;

    if (!isRequired(subject)) {
      setErrors({ subject: 'Subject is required.' });
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      await onSubmit({
        subject: subject.trim(),
        date: toISODate(deadline),
        time: toTimeString(deadline),
        notes: notes.trim(),
        reminder,
      });
    } catch (error) {
      setSubmitError(
        typeof error === 'string' ? error : 'Unable to save the task. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <View style={styles.card}>
            <CustomInput
              label="Subject"
              icon="book-outline"
              value={subject}
              onChangeText={(value) => {
                setSubject(value);
                setSubmitError(null);
                if (errors.subject) setErrors({});
              }}
              placeholder="e.g. Mobile Multi Platform assignment"
              autoCapitalize="sentences"
              error={errors.subject}
              maxLength={120}
              returnKeyType="next"
            />

            <View style={styles.row}>
              <View style={styles.half}>
                <DateTimeField
                  label="Date"
                  mode="date"
                  value={deadline}
                  onChange={(value) => {
                    setDeadline(value);
                    setSubmitError(null);
                  }}
                />
              </View>
              <View style={[styles.half, styles.secondColumn]}>
                <DateTimeField
                  label="Time"
                  mode="time"
                  value={deadline}
                  onChange={(value) => {
                    setDeadline(value);
                    setSubmitError(null);
                  }}
                />
              </View>
            </View>

            <View style={styles.spacer} />

            <ReminderPicker
              value={reminder}
              onChange={(value) => {
                setReminder(value);
                setSubmitError(null);
              }}
            />

            <View style={styles.spacer} />

            <CustomInput
              label="Notes"
              value={notes}
              onChangeText={(value) => {
                setNotes(value);
                setSubmitError(null);
              }}
              placeholder="Add details, links, or reminders for this task..."
              multiline
              maxLength={600}
              style={styles.lastField}
            />
          </View>

          <Text style={styles.hint}>
            Subject, date, and time are required. New tasks default to 3 days before;
            choose No reminder to disable it.
          </Text>

          {submitError ? <FormMessage message={submitError} style={styles.submitError} /> : null}

          <PrimaryButton
            title={submitLabel}
            icon="checkmark-circle-outline"
            loading={submitting}
            onPress={() => {
              void handleSubmit();
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  content: {
    padding: spacing.screen,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
    width: '100%',
  },
  inner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  row: {
    flexDirection: 'row',
  },
  half: {
    flex: 1,
  },
  secondColumn: {
    marginLeft: spacing.md,
  },
  spacer: {
    height: spacing.lg,
  },
  lastField: {
    marginBottom: 0,
  },
  hint: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xs,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    lineHeight: typography.lineHeights.sm,
  },
  submitError: {
    marginBottom: spacing.md,
  },
});

