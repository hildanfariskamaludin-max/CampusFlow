/**
 * ==============================================================================
 * FUNGSI FILE: reminders.ts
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
import type { ReminderOption } from '../types/models';

export type ReminderConfig = {
  value: ReminderOption;
  label: string;
};

const REMINDER_LABELS: Record<ReminderOption, string> = {
  none: 'No reminder',
  deadline: 'At deadline',
  hour: '1 hour before',
  day: '1 day before',
  twoDays: '2 days before',
  threeDays: '3 days before',
};

/** Options shown in the picker. `deadline` remains readable for legacy tasks. */
export const REMINDER_OPTIONS: ReminderConfig[] = [
  { value: 'none', label: REMINDER_LABELS.none },
  { value: 'threeDays', label: REMINDER_LABELS.threeDays },
  { value: 'twoDays', label: REMINDER_LABELS.twoDays },
  { value: 'day', label: REMINDER_LABELS.day },
  { value: 'hour', label: REMINDER_LABELS.hour },
];

export const getReminderLabel = (reminder: ReminderOption): string =>
  REMINDER_LABELS[reminder] ?? REMINDER_LABELS.none;

