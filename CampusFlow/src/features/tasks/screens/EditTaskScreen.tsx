import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import EmptyState from '../../../components/common/EmptyState';
import ScreenHeader from '../../../components/common/ScreenHeader';
import useStatusBar from '../../../hooks/useStatusBar';
import { cancelTaskReminder, scheduleTaskReminder } from '../../../services/notificationService';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectTaskById, updateTask } from '../../../store/slices/taskSlice';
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

  if (!task) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Edit Task" />
        <View style={styles.fallback}>
          <EmptyState
            icon="alert-circle-outline"
            title="Task not found"
            message="This task may have been deleted. Go back to your task list to continue."
            actionLabel="Back to tasks"
            onAction={() => router.back()}
          />
        </View>
      </View>
    );
  }

  const handleSubmit = async (values: TaskInput) => {
    await cancelTaskReminder(task.reminderId);

    const reminderId = await scheduleTaskReminder({
      taskId: task.id,
      ...values,
    });

    dispatch(updateTask({ id: task.id, ...values, reminderId }));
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
