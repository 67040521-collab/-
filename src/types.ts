export type CategoryId =
  | 'meal'
  | 'study'
  | 'homework'
  | 'exercise'
  | 'work'
  | 'rest'
  | 'sleep';

export type ActivityStatus = 'pending' | 'in_progress' | 'done';

export type NavTab = 'dashboard' | 'schedule' | 'habits' | 'calendar' | 'stats';

export type ThemeMode = 'light' | 'dark';

export type CalendarViewMode = 'day' | 'week' | 'month';

export interface Activity {
  id: string;
  title: string;
  category: CategoryId;
  date: string; // YYYY-MM-DD (local date)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  notes: string;
  reminderMinutes: number | null; // null = no reminder, 0 = at start, 5/10/15/30/60
  status: ActivityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  title: string;
  category: CategoryId;
  targetNote: string; // e.g. "อย่างน้อย 30 นาที" or "8 แก้วต่อวัน"
  completedDates: string[]; // array of YYYY-MM-DD
  createdAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  remindersEnabled: boolean;
  displayName: string;
}

export interface PlannerBackup {
  version: number;
  exportedAt: string;
  activities: Activity[];
  habits: Habit[];
  settings: Partial<AppSettings>;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}
