/**
 * ==============================================================================
 * FUNGSI FILE: EditTaskScreen.tsx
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import EmptyState from '../../../components/common/EmptyState';
import LoadingState from '../../../components/common/LoadingState';
import ScreenHeader from '../../../components/common/ScreenHeader';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectTaskById,
  selectTaskStatus,
  updateTask,
} from '../../../store/slices/taskSlice';
import colors from '../../../theme/colors';
import spacing from '../../../theme/spacing';
import type { TaskInput } from '../../../types/models';
import TaskForm from '../components/TaskForm';

export default function EditTaskScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const { taskId } = useLocalSearchParams<{ taskId: string }>();
  const dispatch = useAppDispatch();
  const task = useAppSelector((state) => selectTaskById(state, taskId));
  const taskStatus = useAppSelector(selectTaskStatus);

  if (!task) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Edit Task" />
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

  const handleSubmit = async (values: TaskInput) => {
    await dispatch(updateTask({ id: task.id, values })).unwrap();
    router.back();
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title="Edit Task" />
      <TaskForm
        key={task.id}
        initialValues={task}
        submitLabel="Save Changes"
        onSubmit={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  fallback: {
    flex: 1,
    padding: spacing.screen,
    justifyContent: 'center',
  },
});

