/**
 * ==============================================================================
 * FUNGSI FILE: reminderStorage.ts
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
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Device-local mapping:
 *   user id -> { [task id]: scheduled local notification id }
 *
 * The backend never stores `reminderId`; it only exists on this device so the
 * app can cancel or reschedule the right notification after API operations.
 */
const STORAGE_KEY = 'campusflow.reminders.v1';

export type ReminderMap = Record<string, string>;
type ReminderStore = Record<string, ReminderMap>;

const isStringRecord = (value: unknown): value is ReminderMap => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;

  return Object.values(value as Record<string, unknown>).every(
    (entry) => typeof entry === 'string'
  );
};

async function readStore(): Promise<ReminderStore> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const store: ReminderStore = {};
    for (const [userId, map] of Object.entries(parsed as Record<string, unknown>)) {
      if (isStringRecord(map)) store[userId] = { ...map };
    }

    return store;
  } catch {
    return {};
  }
}

async function writeStore(store: ReminderStore): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Reminder ids are best-effort local metadata.
  }
}

export async function loadReminderMap(userId: string): Promise<ReminderMap> {
  const store = await readStore();
  return { ...(store[userId] ?? {}) };
}

export async function saveReminderMap(userId: string, map: ReminderMap): Promise<void> {
  const store = await readStore();

  if (Object.keys(map).length > 0) {
    store[userId] = { ...map };
  } else {
    delete store[userId];
  }

  await writeStore(store);
}

export async function clearAllReminderMaps(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage failures should not block logout.
  }
}

