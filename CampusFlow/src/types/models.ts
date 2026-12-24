

export type TaskStatus = 'active' | 'finished';


export type ReminderOption =
  | 'none'
  | 'deadline'
  | 'hour'
  | 'day'
  | 'twoDays'
  | 'threeDays';

export type Task = {
  id: string;
  subject: string;
  date: string;
  time: string;
  notes: string;
  status: TaskStatus;
  reminder: ReminderOption;
  reminderId?: string | null;
};


export type TaskInput = {
  subject: string;
  date: string;
  time: string;
  notes?: string;
  reminder: ReminderOption;
};

export type Profile = {
  fullName: string;
  email: string;
  studentId: string;
  avatarUri?: string | null;
};

