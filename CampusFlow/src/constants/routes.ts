/**
 * ==============================================================================
 * FUNGSI FILE: routes.ts
 * File ini digunakan untuk menunjang utilitas dan tipe data aplikasi.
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

