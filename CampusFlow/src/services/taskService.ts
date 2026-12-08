/**
 * taskService
 * Reserved for the task API integration.
 *
 * Tasks currently live in Redux memory only. These endpoint paths document
 * the planned REST contract for the backend stage.
 */
type TaskEndpoints = {
  list: string;
  create: string;
  detail: (taskId: string) => string;
  update: (taskId: string) => string;
  remove: (taskId: string) => string;
};

export const TASK_ENDPOINTS: TaskEndpoints = {
  list: '/tasks',
  create: '/tasks',
  detail: (taskId) => `/tasks/${taskId}`,
  update: (taskId) => `/tasks/${taskId}`,
  remove: (taskId) => `/tasks/${taskId}`,
};

export default TASK_ENDPOINTS;
