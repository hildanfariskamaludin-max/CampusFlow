import { useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { hydrateTasks } from '../store/slices/taskSlice';
import { loadPersistedTasks, savePersistedTasks } from '../store/taskPersistence';

/**
 * Restores tasks from device storage once, then saves every change. Hydration
 * is gated so the seeded demo tasks cannot overwrite existing saved data before
 * the async read finishes.
 */
export default function useTaskPersistence(): void {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector((state) => state.tasks.tasks);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    loadPersistedTasks()
      .then((stored) => {
        if (!active || !stored) return;
        dispatch(hydrateTasks(stored));
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    void savePersistedTasks(tasks);
  }, [hydrated, tasks]);
}
