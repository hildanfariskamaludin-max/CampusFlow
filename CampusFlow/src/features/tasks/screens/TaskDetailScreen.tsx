/**
 * ==============================================================================
 * FUNGSI FILE: TaskDetailScreen.tsx
 * File ini digunakan untuk menangani layar fitur utama aplikasi (Home, Auth, Profile, Task).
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
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../../../components/buttons/PrimaryButton';
import SecondaryButton from '../../../components/buttons/SecondaryButton';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import FormMessage from '../../../components/common/FormMessage';
import LoadingState from '../../../components/common/LoadingState';
import ScreenHeader from '../../../components/common/ScreenHeader';
import SectionTitle from '../../../components/common/SectionTitle';
import { getReminderLabel } from '../../../constants/reminders';
import ROUTES, { taskEditPath } from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  deleteTask,
  finishTask,
  selectTaskById,
  selectTaskStatus,
} from '../../../store/slices/taskSlice';
import colors from '../../../theme/colors';
import radius from '../../../theme/radius';
import shadows from '../../../theme/shadows';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import { formatRelativeDate, formatTaskDate } from '../../../utils/date';

export default function TaskDetailScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const { taskId } = useLocalSearchParams<{ taskId: string }>();
  const dispatch = useAppDispatch();
  const task = useAppSelector((state) => selectTaskById(state, taskId));
  const taskStatus = useAppSelector(selectTaskStatus);
  const [dialog, setDialog] = useState<'finish' | 'delete' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!task) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Task Detail" />
        {taskStatus === 'loading' ? (
          <LoadingState message="Loading task..." />
        ) : (
          <View style={styles.fallback}>
            <EmptyState
              icon="alert-circle-outline"
              title="Task not found"
              message="This task may have been deleted. Go back to your task list to continue."
              actionLabel="Back to tasks"
              onAction={() => router.back()}
            />
          </View>
        )}
      </View>
    );
  }

  const handleFinish = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setActionError(null);
    try {
      await dispatch(finishTask(task.id)).unwrap();
      setDialog(null);
      router.replace(ROUTES.HISTORY);
    } catch (error) {
      setDialog(null);
      setActionError(
        typeof error === 'string' ? error : 'Unable to finish the task. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setActionError(null);
    try {
      await dispatch(deleteTask(task.id)).unwrap();
      setDialog(null);
      router.back();
    } catch (error) {
      setDialog(null);
      setActionError(
        typeof error === 'string' ? error : 'Unable to delete the task. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title="Task Detail" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <View style={styles.heroCard}>
            <View style={styles.chipRow}>
              <View style={styles.relativeChip}>
                <Ionicons name="alarm-outline" size={13} color={colors.secondary} />
                <Text style={styles.relativeText}>{formatRelativeDate(task.date)}</Text>
              </View>

              {task.status === 'finished' ? (
                <View style={styles.finishedChip}>
                  <Ionicons name="checkmark-circle" size={13} color={colors.secondary} />
                  <Text style={styles.finishedText}>Finished</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.subject}>{task.subject}</Text>

            <View style={styles.divider} />

            <View style={styles.metaGrid}>
              <View style={styles.metaBlock}>
                <View style={styles.metaIcon}>
                  <Ionicons name="calendar-outline" size={18} color={colors.secondary} />
                </View>
                <View style={styles.metaText}>
                  <Text style={styles.metaLabel}>Date</Text>
                  <Text style={styles.metaValue}>{formatTaskDate(task.date)}</Text>
                </View>
              </View>

              <View style={styles.metaBlock}>
                <View style={styles.metaIcon}>
                  <Ionicons name="time-outline" size={18} color={colors.secondary} />
                </View>
                <View style={styles.metaText}>
                  <Text style={styles.metaLabel}>Time</Text>
                  <Text style={styles.metaValue}>{task.time}</Text>
                </View>
              </View>
            </View>

            {task.status === 'active' && task.reminder !== 'none' ? (
              <View style={styles.reminderRow}>
                <View style={styles.metaIcon}>
                  <Ionicons name="notifications-outline" size={18} color={colors.secondary} />
                </View>
                <View style={styles.metaText}>
                  <Text style={styles.metaLabel}>Reminder</Text>
                  <Text style={styles.metaValue}>{getReminderLabel(task.reminder)}</Text>
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.section}>
            <SectionTitle title="Notes" />
            <View style={styles.notesCard}>
              <Text style={[styles.notes, !task.notes && styles.notesEmpty]}>
                {task.notes || 'No notes added for this task.'}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            {actionError ? <FormMessage message={actionError} style={styles.actionError} /> : null}

            {task.status === 'active' ? (
              <>
                <PrimaryButton
                  title="Finish Task"
                  icon="checkmark-done-outline"
                  loading={isSubmitting}
                  onPress={() => setDialog('finish')}
                />
                <SecondaryButton
                  title="Edit Task"
                  icon="create-outline"
                  variant="soft"
                  disabled={isSubmitting}
                  onPress={() => router.push(taskEditPath(task.id))}
                  style={styles.secondaryAction}
                />
              </>
            ) : (
              <SecondaryButton
                title="Delete Task"
                icon="trash-outline"
                variant="soft"
                disabled={isSubmitting}
                onPress={() => setDialog('delete')}
              />
            )}
          </View>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={dialog === 'finish'}
        icon="checkmark-done-outline"
        title="Finish this task?"
        message={`"${task.subject}" will move to History. You can delete it from there.`}
        confirmLabel={isSubmitting ? 'Finishing...' : 'Finish Task'}
        cancelLabel="Not yet"
        onConfirm={() => {
          void handleFinish();
        }}
        onCancel={() => {
          if (!isSubmitting) setDialog(null);
        }}
      />

      <ConfirmDialog
        visible={dialog === 'delete'}
        icon="trash-outline"
        title="Delete this task?"
        message={`"${task.subject}" will be permanently removed from History. This cannot be undone.`}
        confirmLabel={isSubmitting ? 'Deleting...' : 'Delete Task'}
        cancelLabel="Keep Task"
        onConfirm={() => {
          void handleDelete();
        }}
        onCancel={() => {
          if (!isSubmitting) setDialog(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  scroll: {
    flex: 1,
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
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadows.card,
  },
  chipRow: {
    flexDirection: 'row',
  },
  relativeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  relativeText: {
    marginLeft: spacing.xs + 1,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  finishedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
    backgroundColor: colors.lightBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  finishedText: {
    marginLeft: spacing.xs + 1,
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  subject: {
    marginTop: spacing.md,
    color: colors.textPrimary,
    fontSize: typography.sizes.xl,
    lineHeight: typography.lineHeights.xl,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  metaGrid: {
    flexDirection: 'row',
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  metaBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  metaText: {
    flex: 1,
  },
  metaLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  metaValue: {
    marginTop: 2,
    color: colors.textPrimary,
    fontSize: typography.sizes.sm + 1,
    fontWeight: typography.weights.semibold,
  },
  section: {
    marginTop: spacing.xl,
  },
  notesCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.soft,
  },
  notes: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm + 1,
    lineHeight: typography.lineHeights.xl,
  },
  notesEmpty: {
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  actions: {
    marginTop: spacing.xl,
  },
  actionError: {
    marginBottom: spacing.md,
  },
  secondaryAction: {
    marginTop: spacing.md,
  },
  fallback: {
    flex: 1,
    padding: spacing.screen,
    justifyContent: 'center',
  },
});

