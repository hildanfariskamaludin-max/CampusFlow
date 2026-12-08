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
import CustomInput from '../../../components/inputs/CustomInput';
import DateTimeField from '../../../components/inputs/DateTimeField';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import type { Task, TaskInput } from '../../../types/models';
import { parseTaskDate, toISODate, toTimeString } from '../../../utils/date';
import { isRequired } from '../../../utils/formatters';

type TaskFormProps = {
  initialValues?: Task;
  submitLabel?: string;
  onSubmit: (values: TaskInput) => void;
};

/**
 * Shared form for Add Task and Edit Task so both screens stay identical.
 * Only the three product fields are collected: subject, date & time, notes.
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
  const [errors, setErrors] = useState<{ subject?: string }>({});

  const handleSubmit = () => {
    if (!isRequired(subject)) {
      setErrors({ subject: 'Subject is required.' });
      return;
    }

    setErrors({});
    onSubmit({
      subject: subject.trim(),
      date: toISODate(deadline),
      time: toTimeString(deadline),
      notes: notes.trim(),
    });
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
                  onChange={setDeadline}
                />
              </View>
              <View style={[styles.half, styles.secondColumn]}>
                <DateTimeField
                  label="Time"
                  mode="time"
                  value={deadline}
                  onChange={setDeadline}
                />
              </View>
            </View>

            <View style={styles.spacer} />

            <CustomInput
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="Add details, links, or reminders for this task..."
              multiline
              maxLength={600}
              style={styles.lastField}
            />
          </View>

          <Text style={styles.hint}>
            Subject, date, and time are required. Notes are optional.
          </Text>

          <PrimaryButton
            title={submitLabel}
            icon="checkmark-circle-outline"
            onPress={handleSubmit}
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
});
