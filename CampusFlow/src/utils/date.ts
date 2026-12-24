/**
 * ==============================================================================
 * FUNGSI FILE: date.ts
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
 * Date helpers for tasks.
 *
 * Tasks store `date` as a local `YYYY-MM-DD` string and `time` as `HH:mm`,
 * which keeps Redux state serialisable and avoids timezone surprises.
 */

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAYS_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const pad2 = (value: number | string): string => String(value).padStart(2, '0');

export const addDays = (date: Date, amount: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};

export const toISODate = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const toTimeString = (date: Date): string =>
  `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;

export const parseTaskDate = (dateString: string, timeString = '00:00'): Date => {
  const [year, month, day] = String(dateString).split('-').map(Number);
  const [hours, minutes] = String(timeString || '00:00').split(':').map(Number);

  return new Date(year, (month || 1) - 1, day || 1, hours || 0, minutes || 0);
};

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const dayDifference = (dateString: string): number => {
  const target = startOfDay(parseTaskDate(dateString));
  const today = startOfDay(new Date());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
};

export const isToday = (dateString: string): boolean => dayDifference(dateString) === 0;

export const isTomorrow = (dateString: string): boolean => dayDifference(dateString) === 1;

export const isOverdue = (dateString: string): boolean => dayDifference(dateString) < 0;

/** "Today", "Tomorrow", "Yesterday", "2 days ago", "12 Dec 2026" */
export const formatRelativeDate = (dateString: string): string => {
  const difference = dayDifference(dateString);

  if (difference === 0) return 'Today';
  if (difference === 1) return 'Tomorrow';
  if (difference === -1) return 'Yesterday';
  if (difference < 0) return `${Math.abs(difference)} days ago`;

  const date = parseTaskDate(dateString);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
};

/** "12 Dec 2026" */
export const formatTaskDate = (dateString: string): string => {
  const date = parseTaskDate(dateString);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
};

/** "Sunday, 6 December 2026" */
export const formatFullDate = (date: Date = new Date()): string =>
  `${DAYS_LONG[date.getDay()]}, ${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;

export const getGreeting = (date: Date = new Date()): string => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export const sortTasksByDeadline = <T extends { date: string; time: string }>(tasks: T[]): T[] =>
  [...tasks].sort(
    (a, b) => parseTaskDate(a.date, a.time).getTime() - parseTaskDate(b.date, b.time).getTime()
  );

export const countDueToday = (tasks: Array<{ date: string }>): number =>
  tasks.filter((task) => isToday(task.date)).length;

