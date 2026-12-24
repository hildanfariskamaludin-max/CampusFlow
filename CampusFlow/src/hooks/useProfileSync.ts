/**
 * ==============================================================================
 * FUNGSI FILE: useProfileSync.ts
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
import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAuthStatus, selectAuthUser } from '../store/slices/authSlice';
import { fetchProfile, loadLocalAvatar } from '../store/slices/profileSlice';

/**
 * Syncs the profile after login/restore: refreshes backend fields through the
 * profile API and loads the device-local avatar for the signed-in account.
 */
export default function useProfileSync(): void {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const userId = useAppSelector(selectAuthUser)?.id ?? null;

  useEffect(() => {
    if (status !== 'authenticated' || !userId) return;

    void dispatch(loadLocalAvatar());
    void dispatch(fetchProfile());
  }, [status, userId, dispatch]);
}

