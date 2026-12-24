/**
 * ==============================================================================
 * FUNGSI FILE: index.ts
 * File ini digunakan untuk mengelola State Management Redux secara global.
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
import { configureStore } from '@reduxjs/toolkit';

import { setUnauthorizedHandler } from '../services/api';
import { cancelAllTaskReminders } from '../services/notificationService';
import { clearAllReminderMaps } from '../services/reminderStorage';
import authReducer, { endSession } from './slices/authSlice';
import profileReducer from './slices/profileSlice';
import taskReducer from './slices/taskSlice';

/**
 * CampusFlow Redux store.
 * Auth, tasks, and profile all hydrate from the Express/MySQL backend.
 */
const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: taskReducer,
    profile: profileReducer,
  },
});

// A 401 from a protected endpoint means the stored JWT is no longer valid.
// The Axios interceptor clears the stored session first; this resets Redux
// state and removes device-local reminders mapped to that session.
setUnauthorizedHandler(() => {
  store.dispatch(endSession());
  void Promise.all([cancelAllTaskReminders(), clearAllReminderMaps()]);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;

