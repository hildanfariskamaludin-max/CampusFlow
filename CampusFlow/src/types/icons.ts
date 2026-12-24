/**
 * ==============================================================================
 * FUNGSI FILE: icons.ts
 * File ini digunakan untuk menunjang utilitas dan tipe data aplikasi.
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
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

/** Every valid Ionicons glyph name, so icon props are checked by TypeScript. */
export type IoniconName = ComponentProps<typeof Ionicons>['name'];

