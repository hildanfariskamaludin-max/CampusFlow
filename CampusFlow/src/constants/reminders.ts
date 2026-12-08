import type { ReminderOption } from '../types/models';

export type ReminderConfig = {
  value: ReminderOption;
  label: string;
};

export const REMINDER_OPTIONS: ReminderConfig[] = [
  { value: 'none', label: 'No reminder' },
  { value: 'deadline', label: 'At deadline' },
  { value: 'hour', label: '1 hour before' },
  { value: 'day', label: '1 day before' },
  { value: 'threeDays', label: '3 days before' },
];

export const getReminderLabel = (reminder: ReminderOption): string =>
  REMINDER_OPTIONS.find((option) => option.value === reminder)?.label ?? 'No reminder';
