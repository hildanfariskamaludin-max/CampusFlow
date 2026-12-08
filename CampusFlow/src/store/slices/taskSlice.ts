import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { createDemoTasks } from '../../constants/demoData';
import type { Task, TaskInput } from '../../types/models';
import { createId } from '../../utils/formatters';
import type { RootState } from '../index';

/**
 * Task state.
 *
 * A task only has the three product fields required by the brief
 * (subject, date + time, notes) plus a local technical id.
 */
type TaskState = {
  tasks: Task[];
};

const initialState: TaskState = {
  tasks: createDemoTasks(),
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask: {
      reducer: (state, action: PayloadAction<Task>) => {
        state.tasks.unshift(action.payload);
      },
      prepare: (task: TaskInput) => ({
        payload: {
          id: createId(),
          subject: task.subject,
          date: task.date,
          time: task.time,
          notes: task.notes || '',
          status: 'active' as const,
          reminder: task.reminder,
          reminderId: null,
        },
      }),
    },
    updateTask: (state, action: PayloadAction<{ id: string } & Partial<Omit<Task, 'id'>>>) => {
      const { id, ...changes } = action.payload;
      const task = state.tasks.find((item) => item.id === id);

      if (task) {
        Object.assign(task, changes);
      }
    },
    finishTask: (state, action: PayloadAction<string>) => {
      const index = state.tasks.findIndex((task) => task.id === action.payload);

      if (index === -1) return;

      const [task] = state.tasks.splice(index, 1);
      task.status = 'finished';
      task.reminderId = null;
      state.tasks.unshift(task);
    },
    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
    },
    hydrateTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload;
    },
  },
});

export const { addTask, updateTask, finishTask, deleteTask, hydrateTasks } = taskSlice.actions;

export const selectActiveTasks = (state: RootState) =>
  state.tasks.tasks.filter((task) => task.status === 'active');
export const selectFinishedTasks = (state: RootState) =>
  state.tasks.tasks.filter((task) => task.status === 'finished');
export const selectTaskById = (state: RootState, taskId: string | undefined) =>
  state.tasks.tasks.find((task) => task.id === taskId);

export default taskSlice.reducer;
