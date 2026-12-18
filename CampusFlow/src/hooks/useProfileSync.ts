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
