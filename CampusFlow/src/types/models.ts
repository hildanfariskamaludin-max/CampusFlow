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
