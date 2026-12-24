/**
 * ==============================================================================
 * FUNGSI FILE: notificationService.ts
 * File ini digunakan untuk menghubungkan aplikasi dengan REST API backend menggunakan Axios dan local storage.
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
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { taskDetailPath } from '../constants/routes';
import type { ReminderOption } from '../types/models';
import { getReminderDate } from '../utils/reminder';

const CHANNEL_ID = 'task-reminders';

/** Expo web has no local notification support; the UI degrades gracefully. */
export const NOTIFICATIONS_SUPPORTED = Platform.OS !== 'web';

let configurationPromise: Promise<void> | null = null;

const safely = async <T>(operation: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await operation();
  } catch {
    return fallback;
  }
};

/** Sets the foreground presentation handler and the Android channel. */
export function configureNotifications(): Promise<void> {
  if (!NOTIFICATIONS_SUPPORTED) return Promise.resolve();
  if (configurationPromise) return configurationPromise;

  configurationPromise = (async () => {
    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: 'Task reminders',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'default',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#315B91',
        });
      }
    } catch {
      // Retry on the next call if the native module was not ready yet.
      configurationPromise = null;
    }
  })();

  return configurationPromise;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!NOTIFICATIONS_SUPPORTED) return false;

  await configureNotifications();

  const current = await safely(() => Notifications.getPermissionsAsync(), null);
  if (current?.granted) return true;
  if (current && !current.canAskAgain) return false;

  const requested = await safely(() => Notifications.requestPermissionsAsync(), null);
  return requested?.granted ?? false;
}

type ScheduleTaskReminderInput = {
  taskId: string;
  subject: string;
  date: string;
  time: string;
  reminder: ReminderOption;
};

/**
 * Schedules one local notification for a task. Returns the notification id, or
 * null when the reminder is disabled, already in the past, or not permitted.
 */
export async function scheduleTaskReminder({
  taskId,
  subject,
  date,
  time,
  reminder,
}: ScheduleTaskReminderInput): Promise<string | null> {
  if (!NOTIFICATIONS_SUPPORTED || reminder === 'none') return null;

  const triggerDate = getReminderDate(date, time, reminder);
  if (!triggerDate || triggerDate.getTime() <= Date.now()) return null;

  const granted = await requestNotificationPermission();
  if (!granted) return null;

  const body =
    reminder === 'deadline'
      ? `${subject} is due now (${time}).`
      : reminder === 'hour'
        ? `${subject} is due in 1 hour at ${time}.`
        : reminder === 'day'
          ? `${subject} is due tomorrow at ${time}.`
          : reminder === 'twoDays'
            ? `${subject} is due in 2 days at ${time}.`
            : `${subject} is due in 3 days at ${time}.`;

  return safely(
    () =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: 'CampusFlow reminder',
          body,
          sound: 'default',
          data: { taskId, path: taskDetailPath(taskId) },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId: CHANNEL_ID,
        },
      }),
    null
  );
}

export async function cancelTaskReminder(notificationId?: string | null): Promise<void> {
  if (!NOTIFICATIONS_SUPPORTED || !notificationId) return;

  await safely(() => Notifications.cancelScheduledNotificationAsync(notificationId), null);
}

/** Cancels every scheduled CampusFlow reminder (used when logging out). */
export async function cancelAllTaskReminders(): Promise<void> {
  if (!NOTIFICATIONS_SUPPORTED) return;

  await safely(() => Notifications.cancelAllScheduledNotificationsAsync(), undefined);
}

/** Opens the matching task detail when the user taps a reminder. */
export function listenForNotificationResponse(handler: (path: string) => void): () => void {
  if (!NOTIFICATIONS_SUPPORTED) return () => {};

  try {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const path = response.notification.request.content.data?.path;
      if (typeof path === 'string') handler(path);
    });

    return () => subscription.remove();
  } catch {
    return () => {};
  }
}

/**
 * Handles a notification tap that launched the app from a cold start. The
 * stored response is cleared so the same route is not pushed again on reload.
 */
export function takeInitialNotificationPath(): string | null {
  if (!NOTIFICATIONS_SUPPORTED) return null;

  try {
    const response = Notifications.getLastNotificationResponse();
    const path = response?.notification.request.content.data?.path;
    if (typeof path !== 'string') return null;

    Notifications.clearLastNotificationResponse();
    return path;
  } catch {
    return null;
  }
}

