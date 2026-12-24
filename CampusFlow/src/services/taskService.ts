/**
 * ==============================================================================
 * FUNGSI FILE: taskService.ts
 * File ini digunakan untuk menghubungkan aplikasi dengan REST API backend menggunakan Axios dan local storage.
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
import type { ReminderOption, Task, TaskInput, TaskStatus } from '../types/models';
import api from './api';

/**
 * Task API client.
 * Maps backend task shapes to the frontend `Task` model; `reminderId` is a
 * device-only field that is attached later from local reminder storage.
 */
type ApiTask = {
  id: string;
  subject: string;
  date: string;
  time: string;
  notes: string;
  status: TaskStatus;
  reminder: ReminderOption;
  createdAt?: string;
  updatedAt?: string;
};

type TaskPayload = {
  success: boolean;
  message: string;
  data: { task: ApiTask };
};

type TaskListPayload = {
  success: boolean;
  message: string;
  data: { tasks: ApiTask[] };
};

export const TASK_ENDPOINTS = {
  list: '/tasks',
  create: '/tasks',
  detail: (taskId: string) => `/tasks/${taskId}`,
  update: (taskId: string) => `/tasks/${taskId}`,
  finish: (taskId: string) => `/tasks/${taskId}/finish`,
  remove: (taskId: string) => `/tasks/${taskId}`,
} as const;

const mapTask = (task: ApiTask): Task => ({
  id: String(task.id),
  subject: task.subject,
  date: task.date,
  time: task.time,
  notes: task.notes ?? '',
  status: task.status,
  reminder: task.reminder,
  reminderId: null,
});

export async function fetchTasksRequest(): Promise<Task[]> {
  const response = await api.get<TaskListPayload>(TASK_ENDPOINTS.list);
  return response.data.data.tasks.map(mapTask);
}

export async function fetchTaskRequest(taskId: string): Promise<Task> {
  const response = await api.get<TaskPayload>(TASK_ENDPOINTS.detail(taskId));
  return mapTask(response.data.data.task);
}

export async function createTaskRequest(input: TaskInput): Promise<Task> {
  const response = await api.post<TaskPayload>(TASK_ENDPOINTS.create, {
    subject: input.subject,
    date: input.date,
    time: input.time,
    notes: input.notes ?? '',
    reminder: input.reminder,
  });

  return mapTask(response.data.data.task);
}

export async function updateTaskRequest(taskId: string, input: TaskInput): Promise<Task> {
  const response = await api.patch<TaskPayload>(TASK_ENDPOINTS.update(taskId), {
    subject: input.subject,
    date: input.date,
    time: input.time,
    notes: input.notes ?? '',
    reminder: input.reminder,
  });

  return mapTask(response.data.data.task);
}

export async function finishTaskRequest(taskId: string): Promise<Task> {
  const response = await api.patch<TaskPayload>(TASK_ENDPOINTS.finish(taskId));
  return mapTask(response.data.data.task);
}

export async function deleteTaskRequest(taskId: string): Promise<void> {
  await api.delete(TASK_ENDPOINTS.remove(taskId));
}

export default {
  fetchTasksRequest,
  fetchTaskRequest,
  createTaskRequest,
  updateTaskRequest,
  finishTaskRequest,
  deleteTaskRequest,
};

