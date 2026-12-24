/**
 * ==============================================================================
 * FUNGSI FILE: models.ts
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
 * Domain models shared across the app.
 *
 * A task stores its date as a local `YYYY-MM-DD` string and its time as
 * `HH:mm`, which keeps Redux state serialisable and avoids timezone surprises.
 */
export type TaskStatus = 'active' | 'finished';

/**
 * Reminder timing. `deadline` is kept for tasks saved before the option was
 * replaced by `twoDays`; new tasks choose from the picker options only.
 */
export type ReminderOption =
  | 'none'
  | 'deadline'
  | 'hour'
  | 'day'
  | 'twoDays'
  | 'threeDays';

export type Task = {
  id: string;
  subject: string;
  date: string;
  time: string;
  notes: string;
  status: TaskStatus;
  reminder: ReminderOption;
  reminderId?: string | null;
};

/** Values collected by the task form, before an id is assigned. */
export type TaskInput = {
  subject: string;
  date: string;
  time: string;
  notes?: string;
  reminder: ReminderOption;
};

export type Profile = {
  fullName: string;
  email: string;
  studentId: string;
  avatarUri?: string | null;
};

