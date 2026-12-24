
import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAuthStatus, selectAuthUser } from '../store/slices/authSlice';
import { fetchProfile, loadLocalAvatar } from '../store/slices/profileSlice';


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

