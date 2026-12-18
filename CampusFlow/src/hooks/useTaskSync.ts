import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAuthStatus, selectAuthUser } from '../store/slices/authSlice';
import { fetchTasks } from '../store/slices/taskSlice';

/**
 * Loads the authenticated user's tasks from the API whenever the session
 * becomes active or the signed-in user changes.
 */
export default function useTaskSync(): void {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const userId = useAppSelector(selectAuthUser)?.id ?? null;

  useEffect(() => {
    if (status !== 'authenticated' || !userId) return;

    void dispatch(fetchTasks());
  }, [status, userId, dispatch]);
}
