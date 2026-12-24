
import { configureStore } from '@reduxjs/toolkit';

import { setUnauthorizedHandler } from '../services/api';
import { cancelAllTaskReminders } from '../services/notificationService';
import { clearAllReminderMaps } from '../services/reminderStorage';
import authReducer, { endSession } from './slices/authSlice';
import profileReducer from './slices/profileSlice';
import taskReducer from './slices/taskSlice';


const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: taskReducer,
    profile: profileReducer,
  },
});




setUnauthorizedHandler(() => {
  store.dispatch(endSession());
  void Promise.all([cancelAllTaskReminders(), clearAllReminderMaps()]);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;

