import type { ReminderOption } from '../types/models';
import { parseTaskDate } from './date';

/**
 * Converts a task deadline plus a reminder option into the date at which the
 * local notification should fire. Returns null when no reminder is selected.
 */
export const getReminderDate = (
  dateString: string,
  timeString: string,
  reminder: ReminderOption
): Date | null => {
  if (reminder === 'none') return null;

  const reminderDate = parseTaskDate(dateString, timeString);

  if (reminder === 'hour') {
    reminderDate.setHours(reminderDate.getHours() - 1);
  } else if (reminder === 'day') {
    reminderDate.setDate(reminderDate.getDate() - 1);
  } else if (reminder === 'twoDays') {
    reminderDate.setDate(reminderDate.getDate() - 2);
  } else if (reminder === 'threeDays') {
    reminderDate.setDate(reminderDate.getDate() - 3);
  }

  return reminderDate;
};
