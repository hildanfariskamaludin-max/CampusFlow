import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import ScreenHeader from '../../../components/common/ScreenHeader';
import ROUTES from '../../../constants/routes';
import useStatusBar from '../../../hooks/useStatusBar';
import { useAppDispatch } from '../../../store/hooks';
import { createTask } from '../../../store/slices/taskSlice';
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
    await dispatch(createTask(values)).unwrap();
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
