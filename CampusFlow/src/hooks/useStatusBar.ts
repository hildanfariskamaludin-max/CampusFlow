/**
 * ==============================================================================
 * FUNGSI FILE: useStatusBar.ts
 * File ini digunakan untuk menyediakan Custom Hooks untuk sinkronisasi data dan lifecycle React.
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
import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import type { StatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

/**
 * Applies the status bar style while a screen is focused.
 * Keeps navy screens readable without hardcoding colors per screen.
 */
export default function useStatusBar(style: StatusBarStyle = 'dark') {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(style);
    }, [style])
  );
}

