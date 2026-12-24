/**
 * ==============================================================================
 * FUNGSI FILE: sessionStorage.ts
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

import type { AuthSession, AuthUser } from './authService';

const SESSION_KEY = 'campusflow.session.v1';

const isAuthUser = (value: unknown): value is AuthUser => {
  if (!value || typeof value !== 'object') return false;

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === 'string' &&
    typeof user.fullName === 'string' &&
    typeof user.email === 'string' &&
    (user.studentId === null || typeof user.studentId === 'string') &&
    (user.avatarUrl === null || typeof user.avatarUrl === 'string')
  );
};

const isAuthSession = (value: unknown): value is AuthSession => {
  if (!value || typeof value !== 'object') return false;

  const session = value as Record<string, unknown>;
  return typeof session.token === 'string' && session.token.length > 0 && isAuthUser(session.user);
};

/** Reads the saved session; invalid or corrupted data is discarded. */
export async function loadStoredSession(): Promise<AuthSession | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isAuthSession(parsed)) {
      await AsyncStorage.removeItem(SESSION_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function saveStoredSession(session: AuthSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function clearStoredSession(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage failures should not block logout.
  }
}

export async function getStoredToken(): Promise<string | null> {
  const session = await loadStoredSession();
  return session?.token ?? null;
}

