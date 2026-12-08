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
