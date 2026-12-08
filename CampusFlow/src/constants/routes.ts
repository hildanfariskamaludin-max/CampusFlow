/**
 * Every route path used by Expo Router lives here so URLs are never
 * duplicated as string literals across the app.
 */
export const ROUTES = {
  // Authentication
  LOGIN: '/login',
  REGISTER: '/register',

  // Main tabs
  HOME: '/',
  HISTORY: '/history',
  PROFILE: '/profile',

  // Create task tab
  ADD_TASK: '/add',

  // Profile stack
  EDIT_PROFILE: '/profile/edit',
  CHANGE_PASSWORD: '/profile/change-password',
} as const;

/** `/tasks/:taskId` */
export const taskDetailPath = (taskId: string) => `/tasks/${taskId}`;

/** `/tasks/:taskId/edit` */
export const taskEditPath = (taskId: string) => `/tasks/${taskId}/edit`;

export default ROUTES;
