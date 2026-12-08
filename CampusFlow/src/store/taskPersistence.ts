import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ReminderOption, Task } from '../types/models';

const STORAGE_KEY = 'campusflow.tasks.v1';

const REMINDER_OPTIONS: ReminderOption[] = [
  'none',
  'deadline',
  'hour',
  'day',
  'twoDays',
  'threeDays',
];

const isReminderOption = (value: unknown): value is ReminderOption =>
  REMINDER_OPTIONS.includes(value as ReminderOption);

const isTask = (value: unknown): value is Task => {
  if (!value || typeof value !== 'object') return false;

  const task = value as Record<string, unknown>;

  return (
    typeof task.id === 'string' &&
    typeof task.subject === 'string' &&
    typeof task.date === 'string' &&
    typeof task.time === 'string' &&
    typeof task.notes === 'string' &&
    (task.status === 'active' || task.status === 'finished') &&
    isReminderOption(task.reminder) &&
    (task.reminderId === undefined ||
      task.reminderId === null ||
      typeof task.reminderId === 'string')
  );
};

/**
 * Loads locally saved tasks. Returns null when nothing has been saved yet, so
 * the caller can keep the seeded demo tasks on the very first launch.
 */
export async function loadPersistedTasks(): Promise<Task[] | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    if (parsed.length === 0) return [];

    const tasks = parsed.filter(isTask);
    return tasks.length > 0 ? tasks : null;
  } catch {
    return null;
  }
}

/** Best-effort save; storage errors should never break the UI. */
export async function savePersistedTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage failures in the local-state demo.
  }
}
