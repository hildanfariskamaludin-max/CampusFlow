import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import ScreenHeader from '../../../components/common/ScreenHeader';
import ROUTES from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { scheduleTaskReminder } from '../../../services/notificationService';
import { useAppDispatch } from '../../../store/hooks';
import { addTask, updateTask } from '../../../store/slices/taskSlice';
import colors from '../../../theme/colors';
import type { TaskInput } from '../../../types/models';
import TaskForm from '../components/TaskForm';

export default function AddTaskScreen() {
  useStatusBar('dark');

  const router = useRouter();
  const dispatch = useAppDispatch();
  // The tab stays mounted, so bumping this key clears the form after saving.
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (values: TaskInput) => {
    const action = dispatch(addTask(values));
    const createdTask = action.payload;

    const reminderId = await scheduleTaskReminder({
      taskId: createdTask.id,
      subject: createdTask.subject,
      date: createdTask.date,
      time: createdTask.time,
      reminder: createdTask.reminder,
    });

    if (reminderId) {
      dispatch(updateTask({ id: createdTask.id, reminderId }));
    }

    setFormKey((previous) => previous + 1);
    router.replace(ROUTES.HOME);
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title="Create Task" showBack={false} />
      <TaskForm key={formKey} submitLabel="Save Task" onSubmit={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.screen,
  },
});
