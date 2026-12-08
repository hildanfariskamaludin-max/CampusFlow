import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TaskCard from '../../../components/cards/TaskCard';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import ROUTES, { taskDetailPath } from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { cancelTaskReminder } from '../../../services/notificationService';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { deleteTask, selectFinishedTasks } from '../../../store/slices/taskSlice';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import type { Task } from '../../../types/models';

export default function HistoryScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const dispatch = useAppDispatch();
  const finishedTasks = useAppSelector(selectFinishedTasks);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const handleDelete = async () => {
    if (!taskToDelete) return;

    await cancelTaskReminder(taskToDelete.reminderId);
    dispatch(deleteTask(taskToDelete.id));
    setTaskToDelete(null);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.title}>History</Text>
              <Text style={styles.subtitle}>
                {finishedTasks.length > 0
                  ? `${finishedTasks.length} finished ${
                      finishedTasks.length === 1 ? 'task' : 'tasks'
                    }`
                  : 'Finished tasks will appear here'}
              </Text>
            </View>

            <View style={styles.headerIcon}>
              <Ionicons name="time-outline" size={22} color={colors.secondary} />
            </View>
          </View>

          {finishedTasks.length > 0 ? (
            <View style={styles.list}>
              {finishedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onPress={() => router.push(taskDetailPath(task.id))}
                  onDelete={() => setTaskToDelete(task)}
                />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="time-outline"
              title="No history yet"
              message="When you finish a task, it moves here. You can delete it from history anytime."
              actionLabel="Back to tasks"
              onAction={() => router.push(ROUTES.HOME)}
            />
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={taskToDelete !== null}
        icon="trash-outline"
        title="Delete this history item?"
        message={
          taskToDelete
            ? `"${taskToDelete.subject}" will be permanently removed. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
    width: '100%',
  },
  inner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: spacing.md,
  },
});
