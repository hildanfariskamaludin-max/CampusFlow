/**
 * ==============================================================================
 * FUNGSI FILE: taskSlice.ts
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
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';

import { getApiErrorMessage } from '../../services/api';
import {
  cancelTaskReminder,
  scheduleTaskReminder,
} from '../../services/notificationService';
import {
  loadReminderMap,
  saveReminderMap,
  type ReminderMap,
} from '../../services/reminderStorage';
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchTasksRequest,
  finishTaskRequest,
  updateTaskRequest,
} from '../../services/taskService';
import type { Task, TaskInput } from '../../types/models';
import type { RootState } from '../index';
import { endSession } from './authSlice';

/**
 * Task state backed by the MySQL API. Tasks are scoped to the authenticated
 * user on the server; local notification ids are tracked separately on-device.
 */
type TaskLoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

type TaskState = {
  tasks: Task[];
  status: TaskLoadStatus;
  error: string | null;
};

const initialState: TaskState = {
  tasks: [],
  status: 'idle',
  error: null,
};

type TaskThunkConfig = { state: RootState; rejectValue: string };

const getUserId = (state: RootState): string | null => state.auth.user?.id ?? null;

async function putReminderMapping(
  userId: string,
  taskId: string,
  notificationId: string | null
): Promise<void> {
  const map = await loadReminderMap(userId);

  if (notificationId) {
    map[taskId] = notificationId;
  } else {
    delete map[taskId];
  }

  await saveReminderMap(userId, map);
}

/**
 * Loads tasks from the API, then attaches local notification ids. Active tasks
 * without a mapping are scheduled (useful on a new device or after reinstall);
 * mappings for finished/missing tasks are cancelled and dropped.
 */
export const fetchTasks = createAsyncThunk<Task[], void, TaskThunkConfig>( // [REDUX + CRUD/API]: thunk mengambil tugas dari backend dan mengisi Redux.
  'tasks/fetchTasks',
  async (_, { getState, rejectWithValue }) => {
    const userId = getUserId(getState());
    if (!userId) return rejectWithValue('You are not signed in.');

    try {
      const tasks = await fetchTasksRequest(); // [CRUD/API]: request GET /api/tasks melalui taskService.
      if (getUserId(getState()) !== userId) {
        return rejectWithValue('Your session has ended. Please sign in again.');
      }

      const map: ReminderMap = await loadReminderMap(userId);
      let changed = false;

      const hydrated = await Promise.all(
        tasks.map(async (task) => {
          if (task.status === 'active' && task.reminder !== 'none') {
            let reminderId: string | null = map[task.id] ?? null;

            if (!reminderId) {
              reminderId = await scheduleTaskReminder({
                taskId: task.id,
                subject: task.subject,
                date: task.date,
                time: task.time,
                reminder: task.reminder,
              });

              if (reminderId) {
                map[task.id] = reminderId;
                changed = true;
              }
            }

            return { ...task, reminderId };
          }

          if (map[task.id]) {
            await cancelTaskReminder(map[task.id]);
            delete map[task.id];
            changed = true;
          }

          return { ...task, reminderId: null };
        })
      );

      if (changed) {
        await saveReminderMap(userId, map);
      }

      if (getUserId(getState()) !== userId) {
        return rejectWithValue('Your session has ended. Please sign in again.');
      }

      return hydrated;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to load your tasks.'));
    }
  },
  {
    // Avoid duplicate reminder scheduling when two loads overlap.
    condition: (_, { getState }) => getState().tasks.status !== 'loading',
  }
);

export const createTask = createAsyncThunk<Task, TaskInput, TaskThunkConfig>( // [REDUX + CRUD/API]: thunk menambah tugas baru ke backend.
  'tasks/createTask',
  async (input, { getState, rejectWithValue }) => {
    const userId = getUserId(getState());
    if (!userId) return rejectWithValue('You are not signed in.');

    try {
      const created = await createTaskRequest(input); // [CRUD/API]: request POST /api/tasks.
      if (getUserId(getState()) !== userId) {
        return rejectWithValue('Your session has ended. Please sign in again.');
      }

      const reminderId = await scheduleTaskReminder({
        taskId: created.id,
        subject: created.subject,
        date: created.date,
        time: created.time,
        reminder: created.reminder,
      });

      await putReminderMapping(userId, created.id, reminderId);
      return { ...created, reminderId };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to save the task.'));
    }
  }
);

export const updateTask = createAsyncThunk<
  Task,
  { id: string; values: TaskInput },
  TaskThunkConfig
>('tasks/updateTask', async ({ id, values }, { getState, rejectWithValue }) => {
  const state = getState();
  const userId = getUserId(state);
  if (!userId) return rejectWithValue('You are not signed in.');

  const existing = state.tasks.tasks.find((task) => task.id === id);

  try {
    const updated = await updateTaskRequest(id, values);
    if (getUserId(getState()) !== userId) {
      return rejectWithValue('Your session has ended. Please sign in again.');
    }

    await cancelTaskReminder(existing?.reminderId);
    const reminderId = await scheduleTaskReminder({
      taskId: updated.id,
      subject: updated.subject,
      date: updated.date,
      time: updated.time,
      reminder: updated.reminder,
    });

    await putReminderMapping(userId, updated.id, reminderId);
    return { ...updated, reminderId };
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Unable to update the task.'));
  }
});

export const finishTask = createAsyncThunk<Task, string, TaskThunkConfig>(
  'tasks/finishTask',
  async (taskId, { getState, rejectWithValue }) => {
    const state = getState();
    const userId = getUserId(state);
    if (!userId) return rejectWithValue('You are not signed in.');

    const existing = state.tasks.tasks.find((task) => task.id === taskId);

    try {
      const finished = await finishTaskRequest(taskId);
      if (getUserId(getState()) !== userId) {
        return rejectWithValue('Your session has ended. Please sign in again.');
      }

      await cancelTaskReminder(existing?.reminderId);
      await putReminderMapping(userId, taskId, null);
      return { ...finished, reminderId: null };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to finish the task.'));
    }
  }
);

export const deleteTask = createAsyncThunk<string, string, TaskThunkConfig>(
  'tasks/deleteTask',
  async (taskId, { getState, rejectWithValue }) => {
    const state = getState();
    const userId = getUserId(state);
    if (!userId) return rejectWithValue('You are not signed in.');

    const existing = state.tasks.tasks.find((task) => task.id === taskId);

    try {
      await deleteTaskRequest(taskId);
      if (getUserId(getState()) !== userId) {
        return rejectWithValue('Your session has ended. Please sign in again.');
      }

      await cancelTaskReminder(existing?.reminderId);
      await putReminderMapping(userId, taskId, null);
      return taskId;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Unable to delete the task.'));
    }
  }
);

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearTaskError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.tasks = action.payload;
        state.error = null;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        // Ignore rejections from a request that started before the session ended.
        if (state.status !== 'loading') return;
        state.status = 'failed';
        state.error = action.payload ?? 'Unable to load your tasks.';
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((task) => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(finishTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((task) => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks.splice(index, 1);
        }
        state.tasks.unshift(action.payload);
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((task) => task.id !== action.payload);
      })
      .addCase(endSession, () => ({ ...initialState }));
  },
});

export const { clearTaskError } = taskSlice.actions;

export const selectAllTasks = (state: RootState) => state.tasks.tasks;
export const selectTaskStatus = (state: RootState) => state.tasks.status;
export const selectTaskError = (state: RootState) => state.tasks.error;
export const selectActiveTasks = (state: RootState) =>
  state.tasks.tasks.filter((task) => task.status === 'active');
export const selectFinishedTasks = (state: RootState) =>
  state.tasks.tasks.filter((task) => task.status === 'finished');
export const selectTaskById = (state: RootState, taskId: string | undefined) =>
  state.tasks.tasks.find((task) => task.id === taskId);

export default taskSlice.reducer;

