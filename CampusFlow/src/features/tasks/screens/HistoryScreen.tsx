/**
 * ==============================================================================
 * FUNGSI FILE: HistoryScreen.tsx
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
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TaskCard from '../../../components/cards/TaskCard';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import EmptyState from '../../../components/common/EmptyState';
import FormMessage from '../../../components/common/FormMessage';
import LoadingState from '../../../components/common/LoadingState';
import ROUTES, { taskDetailPath } from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  deleteTask,
  fetchTasks,
  selectFinishedTasks,
  selectTaskError,
  selectTaskStatus,
} from '../../../store/slices/taskSlice';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import typography from '../../../theme/typography';
import type { Task } from '../../../types/models';

export default function HistoryScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const dispatch = useAppDispatch();
  const finishedTasks = useAppSelector(selectFinishedTasks);
  const taskStatus = useAppSelector(selectTaskStatus);
  const taskError = useAppSelector(selectTaskError);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!taskToDelete || isDeleting) return;

    setIsDeleting(true);
    setActionError(null);
    try {
      await dispatch(deleteTask(taskToDelete.id)).unwrap();
      setTaskToDelete(null);
    } catch (error) {
      setTaskToDelete(null);
      setActionError(
        typeof error === 'string' ? error : 'Unable to delete the task. Please try again.'
      );
    } finally {
      setIsDeleting(false);
    }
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

          {actionError ? <FormMessage message={actionError} style={styles.message} /> : null}

          {taskStatus === 'loading' && finishedTasks.length === 0 ? (
            <LoadingState message="Loading your history..." />
          ) : taskStatus === 'failed' && finishedTasks.length === 0 ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="Couldn't load history"
              message={taskError ?? 'Check that the backend is running, then try again.'}
              actionLabel="Try again"
              onAction={() => {
                void dispatch(fetchTasks());
              }}
            />
          ) : finishedTasks.length > 0 ? (
            <>
              {taskStatus === 'failed' && taskError ? (
                <FormMessage message={taskError} style={styles.message} />
              ) : null}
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
            </>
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
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete'}
        cancelLabel="Cancel"
        onConfirm={() => {
          void handleDelete();
        }}
        onCancel={() => {
          if (!isDeleting) setTaskToDelete(null);
        }}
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
  message: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
});

