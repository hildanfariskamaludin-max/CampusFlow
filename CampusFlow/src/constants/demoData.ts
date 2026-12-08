import type { Profile, Task } from '../types/models';
import { addDays, toISODate } from '../utils/date';

/**
 * Temporary local data for the frontend-only stage.
 * Nothing here is sent to, or loaded from, the backend.
 */
export const DEMO_PROFILE: Profile = {
  fullName: 'Aulia Rahma',
  email: 'aulia.rahma@student.umm.ac.id',
  studentId: '202310370311001',
  avatarUri: null,
};

export const createDemoTasks = (): Task[] => {
  const today = new Date();

  return [
    {
      id: 'demo-task-1',
      subject: 'Mobile Multi Platform — UI Assignment',
      date: toISODate(today),
      time: '23:59',
      notes:
        'Finish the CampusFlow frontend screens and test every navigation flow before submitting.',
      status: 'active',
      reminder: 'none',
    },
    {
      id: 'demo-task-2',
      subject: 'Database Systems Quiz',
      date: toISODate(addDays(today, 1)),
      time: '09:30',
      notes: 'Review normalization, joins, and transaction isolation levels.',
      status: 'active',
      reminder: 'hour',
    },
    {
      id: 'demo-task-3',
      subject: 'Software Engineering Group Report',
      date: toISODate(addDays(today, 3)),
      time: '16:00',
      notes: 'Merge the requirements and design chapters, then send them to the supervisor.',
      status: 'active',
      reminder: 'threeDays',
    },
    {
      id: 'demo-task-4',
      subject: 'Return Library Books',
      date: toISODate(addDays(today, -2)),
      time: '10:00',
      notes: 'Returned the database and software engineering books to the campus library.',
      status: 'finished',
      reminder: 'none',
    },
  ];
};
