

export const ROUTES = {

  LOGIN: '/login',
  REGISTER: '/register',


  HOME: '/',
  HISTORY: '/history',
  PROFILE: '/profile',


  ADD_TASK: '/add',


  EDIT_PROFILE: '/profile/edit',
  CHANGE_PASSWORD: '/profile/change-password',
} as const;


export const taskDetailPath = (taskId: string) => `/tasks/${taskId}`;


export const taskEditPath = (taskId: string) => `/tasks/${taskId}/edit`;

export default ROUTES;

