/**
 * ==============================================================================
 * FUNGSI FILE: _layout.tsx
 * File ini digunakan untuk mengatur sistem Navigasi berbasis file menggunakan Expo Router.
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
import { Stack } from 'expo-router';

import colors from '../../src/theme/colors';

/** Unauthenticated flow: Login <-> Register. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.primary },
      }}
    />
  );
}

