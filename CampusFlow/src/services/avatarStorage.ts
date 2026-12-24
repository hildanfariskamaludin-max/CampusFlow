/**
 * ==============================================================================
 * FUNGSI FILE: avatarStorage.ts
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
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Device-local avatar storage, one avatar per user account.
 *
 * Native: picked images are copied from the temporary picker cache into the
 * app document directory (`avatars/`) so they survive restarts and cache
 * cleanup. Web: the picker returns a data URL (base64) that fits AsyncStorage.
 */
const STORAGE_KEY = 'campusflow.avatars.v1';
const AVATAR_DIR_NAME = 'avatars';

type AvatarStore = Record<string, string>;

const isManagedAvatarUri = (uri: string): boolean => uri.includes(`/${AVATAR_DIR_NAME}/`);

const extensionFor = (uri: string, mimeType?: string | null): string => {
  const fromMime = mimeType?.split('/')[1]?.split('+')[0]?.toLowerCase();
  if (fromMime && /^[a-z0-9]+$/.test(fromMime)) {
    return fromMime === 'jpeg' ? 'jpg' : fromMime;
  }

  const match = /\.([a-z0-9]+)(?:\?|$)/i.exec(uri);
  return match ? match[1].toLowerCase() : 'jpg';
};

async function readStore(): Promise<AvatarStore> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const store: AvatarStore = {};
    for (const [userId, uri] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof uri === 'string' && uri) store[userId] = uri;
    }

    return store;
  } catch {
    return {};
  }
}

async function writeStore(store: AvatarStore): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Avatar metadata is best-effort local storage.
  }
}

function deleteManagedFile(uri: string | null | undefined): void {
  if (!uri || Platform.OS === 'web' || !isManagedAvatarUri(uri)) return;

  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // A missing or already-deleted file is harmless.
  }
}

export async function loadAvatarForUser(userId: string): Promise<string | null> {
  const store = await readStore();
  const uri = store[userId] ?? null;

  if (uri && Platform.OS !== 'web' && isManagedAvatarUri(uri)) {
    try {
      if (!new File(uri).exists) return null;
    } catch {
      return null;
    }
  }

  return uri;
}

/**
 * Persists the chosen avatar for a user. Returns the stored URI (or null when
 * removed). `previousUri` is deleted from the document directory when replaced.
 */
export async function persistAvatarForUser(
  userId: string,
  previousUri: string | null,
  nextUri: string | null,
  mimeType?: string | null
): Promise<string | null> {
  if (nextUri === previousUri) return nextUri;

  if (!nextUri) {
    deleteManagedFile(previousUri);
    const store = await readStore();
    delete store[userId];
    await writeStore(store);
    return null;
  }

  let storedUri = nextUri;

  if (Platform.OS !== 'web' && !isManagedAvatarUri(nextUri)) {
    try {
      const directory = new Directory(Paths.document, AVATAR_DIR_NAME);
      if (!directory.exists) {
        directory.create({ intermediates: true, idempotent: true });
      }

      const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, '_');
      const destination = new File(
        directory,
        `${safeUserId}-${Date.now()}.${extensionFor(nextUri, mimeType)}`
      );
      const source = new File(nextUri);
      await source.copy(destination, { overwrite: true });

      deleteManagedFile(previousUri);
      storedUri = destination.uri;
    } catch {
      // If copying fails, keep the original URI so the preview still works.
      storedUri = nextUri;
    }
  } else if (previousUri !== nextUri) {
    deleteManagedFile(previousUri);
  }

  const store = await readStore();
  store[userId] = storedUri;
  await writeStore(store);

  return storedUri;
}

export async function removeAvatarForUser(
  userId: string,
  previousUri?: string | null
): Promise<void> {
  deleteManagedFile(previousUri);
  const store = await readStore();
  delete store[userId];
  await writeStore(store);
}

