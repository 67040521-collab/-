import {Activity, AppSettings, CategoryId, Habit, PlannerBackup} from '../types';
import {addDays, getTodayKey} from './date';

export const STORAGE_KEYS = {
  activities: 'wandee_activities_v1',
  habits: 'wandee_habits_v1',
  settings: 'wandee_settings_v1',
  notified: 'wandee_notified_v1',
  seeded: 'wandee_seeded_v1',
};

const VALID_CATEGORIES: CategoryId[] = [
  'meal',
  'study',
  'homework',
  'exercise',
  'work',
  'rest',
  'sleep',
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  remindersEnabled: false,
  displayName: 'เพื่อนนักวางแผน',
};

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createSeedData(): {activities: Activity[]; habits: Habit[]} {
  const today = getTodayKey();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const threeDaysAgo = addDays(today, -3);
  const tomorrow = addDays(today, 1);
  const nowIso = new Date().toISOString();

  const activities: Activity[] = [
    // Today — realistic balanced student schedule
    {
      id: generateId('act'),
      title: 'ทานอาหารเช้าและดื่มน้ำอุ่น',
      category: 'meal',
      date: today,
      startTime: '07:30',
      endTime: '08:15',
      notes: 'ไข่ต้ม ขนมปังโฮลวีต นมสด เตรียมความพร้อมก่อนเรียน',
      reminderMinutes: 10,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'เรียนวิชาโครงสร้างข้อมูลและอัลกอริทึม',
      category: 'study',
      date: today,
      startTime: '09:00',
      endTime: '11:30',
      notes: 'จดสรุปเรื่อง Graph และ Shortest Path ห้องเรียนอาคาร B',
      reminderMinutes: 15,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'พักทานอาหารกลางวัน',
      category: 'meal',
      date: today,
      startTime: '12:00',
      endTime: '13:00',
      notes: 'เดินพักสายตาหลังอาหารสัก 10 นาที',
      reminderMinutes: 5,
      status: 'in_progress',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'ทำการบ้านและทบทวนสไลด์บทที่ 5',
      category: 'homework',
      date: today,
      startTime: '14:00',
      endTime: '16:00',
      notes: 'ทำแบบฝึกหัด 5 ข้อ และส่งในระบบก่อนเที่ยงคืน',
      reminderMinutes: 15,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'วิ่งเหยาะ ๆ และยืดเหยียดกล้ามเนื้อ',
      category: 'exercise',
      date: today,
      startTime: '17:30',
      endTime: '18:30',
      notes: 'รอบสวนสาธารณะ 4 กม. ดื่มน้ำให้พอหลังออกกำลังกาย',
      reminderMinutes: 15,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'ทานอาหารเย็นกับครอบครัว',
      category: 'meal',
      date: today,
      startTime: '19:00',
      endTime: '19:45',
      notes: 'วางมือถือไว้ข้างนอกโต๊ะอาหาร พูดคุยผ่อนคลาย',
      reminderMinutes: null,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'พักผ่อน ฟังเพลง อ่านหนังสือที่ชอบ',
      category: 'rest',
      date: today,
      startTime: '20:30',
      endTime: '21:45',
      notes: 'ลดแสงหน้าจอ เตรียมใจให้สงบก่อนนอน',
      reminderMinutes: null,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'เข้านอนหลับพักผ่อนให้เต็มที่',
      category: 'sleep',
      date: today,
      startTime: '22:30',
      endTime: '06:30',
      notes: 'ตั้งปลุกตอนเช้า 06:30 น. เพื่อนอนให้ครบ 8 ชั่วโมง',
      reminderMinutes: 30,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },

    // Past few days for meaningful weekly charts
    {
      id: generateId('act'),
      title: 'เรียนภาคเช้าและแล็บปฏิบัติการ',
      category: 'study',
      date: yesterday,
      startTime: '09:00',
      endTime: '12:00',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'ประชุมกลุ่มโครงงานประจำสัปดาห์',
      category: 'work',
      date: yesterday,
      startTime: '13:30',
      endTime: '15:30',
      notes: 'แบ่งหน้าที่ทำสไลด์นำเสนอ',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'แบดมินตันกับเพื่อน',
      category: 'exercise',
      date: yesterday,
      startTime: '18:00',
      endTime: '19:15',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'นอนหลับพักผ่อน',
      category: 'sleep',
      date: yesterday,
      startTime: '23:00',
      endTime: '06:45',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'ทบทวนเนื้อหาเตรียมสอบย่อย',
      category: 'study',
      date: twoDaysAgo,
      startTime: '10:00',
      endTime: '12:30',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'สรุปรายงานวิชาเลือก',
      category: 'homework',
      date: twoDaysAgo,
      startTime: '14:00',
      endTime: '16:30',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'พักดูซีรีส์ตอนโปรด',
      category: 'rest',
      date: twoDaysAgo,
      startTime: '20:00',
      endTime: '21:30',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'ออกกำลังกายเวทเทรนนิ่งเบา ๆ',
      category: 'exercise',
      date: threeDaysAgo,
      startTime: '17:00',
      endTime: '18:00',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'ทำงานพาร์ทไทม์ร้านกาแฟ',
      category: 'work',
      date: threeDaysAgo,
      startTime: '09:30',
      endTime: '13:30',
      notes: '',
      reminderMinutes: null,
      status: 'done',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'เรียนออนไลน์ภาษาอังกฤษ',
      category: 'study',
      date: tomorrow,
      startTime: '09:30',
      endTime: '11:00',
      notes: 'ฝึกการฟังและพูดหัวข้อการนำเสนองาน',
      reminderMinutes: 15,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: generateId('act'),
      title: 'เตรียมสไลด์โครงงาน',
      category: 'homework',
      date: tomorrow,
      startTime: '14:00',
      endTime: '16:00',
      notes: 'ออกแบบกราฟสรุปผลลัพธ์',
      reminderMinutes: 10,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const habits: Habit[] = [
    {
      id: generateId('hab'),
      title: 'ดื่มน้ำให้ครบ 8 แก้ว',
      category: 'meal',
      targetNote: 'จิบน้ำระหว่างวันทุก 2 ชั่วโมง',
      completedDates: [threeDaysAgo, twoDaysAgo, yesterday, today],
      createdAt: nowIso,
    },
    {
      id: generateId('hab'),
      title: 'อ่านหนังสือพัฒนาตัวเอง',
      category: 'study',
      targetNote: 'อย่างน้อย 20 นาทีก่อนนอน',
      completedDates: [threeDaysAgo, twoDaysAgo, yesterday],
      createdAt: nowIso,
    },
    {
      id: generateId('hab'),
      title: 'ขยับร่างกายหรือออกกำลังกาย',
      category: 'exercise',
      targetNote: '30 นาทีขึ้นไปต่อวัน',
      completedDates: [threeDaysAgo, yesterday],
      createdAt: nowIso,
    },
    {
      id: generateId('hab'),
      title: 'เข้านอนก่อน 23:00 น.',
      category: 'sleep',
      targetNote: 'วางมือถือก่อนนอน 30 นาที',
      completedDates: [twoDaysAgo, yesterday],
      createdAt: nowIso,
    },
  ];

  return {activities, habits};
}

export function loadInitialData(): {
  activities: Activity[];
  habits: Habit[];
  settings: AppSettings;
} {
  try {
    const rawSettings = localStorage.getItem(STORAGE_KEYS.settings);
    const parsedSettings = rawSettings ? JSON.parse(rawSettings) : {};
    const settings: AppSettings = {
      theme: parsedSettings.theme === 'dark' ? 'dark' : 'light',
      remindersEnabled: Boolean(parsedSettings.remindersEnabled),
      displayName:
        typeof parsedSettings.displayName === 'string' && parsedSettings.displayName.trim()
          ? parsedSettings.displayName.trim()
          : DEFAULT_SETTINGS.displayName,
    };

    const hasSeeded = localStorage.getItem(STORAGE_KEYS.seeded);
    const rawActivities = localStorage.getItem(STORAGE_KEYS.activities);
    const rawHabits = localStorage.getItem(STORAGE_KEYS.habits);

    if (!hasSeeded && !rawActivities && !rawHabits) {
      const seed = createSeedData();
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(seed.activities));
      localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(seed.habits));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
      localStorage.setItem(STORAGE_KEYS.seeded, '1');
      return {...seed, settings};
    }

    const activities = rawActivities ? (JSON.parse(rawActivities) as Activity[]) : [];
    const habits = rawHabits ? (JSON.parse(rawHabits) as Habit[]) : [];

    return {
      activities: Array.isArray(activities) ? activities : [],
      habits: Array.isArray(habits) ? habits : [],
      settings,
    };
  } catch {
    return {activities: [], habits: [], settings: DEFAULT_SETTINGS};
  }
}

export function saveActivities(activities: Activity[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    return true;
  } catch {
    return false;
  }
}

export function saveHabits(habits: Habit[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
    return true;
  } catch {
    return false;
  }
}

export function saveSettings(settings: AppSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function getNotifiedKeys(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.notified);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markNotifiedKey(key: string): void {
  try {
    const list = getNotifiedKeys();
    if (!list.includes(key)) {
      const trimmed = [...list, key].slice(-120);
      localStorage.setItem(STORAGE_KEYS.notified, JSON.stringify(trimmed));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function exportBackupJson(
  activities: Activity[],
  habits: Habit[],
  settings: AppSettings,
): string {
  const payload: PlannerBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    activities,
    habits,
    settings,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateBackup(rawText: string): {
  ok: true;
  data: PlannerBackup;
} | {
  ok: false;
  error: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {ok: false, error: 'ไฟล์ไม่ใช่รูปแบบ JSON ที่ถูกต้อง'};
  }

  if (!parsed || typeof parsed !== 'object') {
    return {ok: false, error: 'โครงสร้างข้อมูลในไฟล์ไม่ถูกต้อง'};
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.activities) || !Array.isArray(obj.habits)) {
    return {ok: false, error: 'ไม่พบข้อมูลกิจกรรม (activities) หรือนิสัย (habits) ในไฟล์'};
  }

  const cleanActivities: Activity[] = [];
  for (const item of obj.activities) {
    if (!item || typeof item !== 'object') continue;
    const a = item as Record<string, unknown>;
    if (
      typeof a.title !== 'string' ||
      !a.title.trim() ||
      typeof a.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(a.date) ||
      typeof a.startTime !== 'string' ||
      !/^\d{2}:\d{2}$/.test(a.startTime) ||
      typeof a.endTime !== 'string' ||
      !/^\d{2}:\d{2}$/.test(a.endTime)
    ) {
      return {ok: false, error: 'พบรายการกิจกรรมที่มีข้อมูลวันที่หรือเวลาไม่ครบถ้วน'};
    }
    const category: CategoryId = VALID_CATEGORIES.includes(a.category as CategoryId)
      ? (a.category as CategoryId)
      : 'rest';
    const status =
      a.status === 'done' || a.status === 'in_progress' || a.status === 'pending'
        ? a.status
        : 'pending';
    cleanActivities.push({
      id: typeof a.id === 'string' && a.id ? a.id : generateId('act'),
      title: a.title.trim(),
      category,
      date: a.date,
      startTime: a.startTime,
      endTime: a.endTime,
      notes: typeof a.notes === 'string' ? a.notes : '',
      reminderMinutes:
        typeof a.reminderMinutes === 'number' && a.reminderMinutes >= 0
          ? a.reminderMinutes
          : null,
      status,
      createdAt: typeof a.createdAt === 'string' ? a.createdAt : new Date().toISOString(),
      updatedAt: typeof a.updatedAt === 'string' ? a.updatedAt : new Date().toISOString(),
    });
  }

  const cleanHabits: Habit[] = [];
  for (const item of obj.habits) {
    if (!item || typeof item !== 'object') continue;
    const h = item as Record<string, unknown>;
    if (typeof h.title !== 'string' || !h.title.trim()) {
      return {ok: false, error: 'พบรายการนิสัยที่ไม่มีชื่อ'};
    }
    const category: CategoryId = VALID_CATEGORIES.includes(h.category as CategoryId)
      ? (h.category as CategoryId)
      : 'study';
    const completedDates = Array.isArray(h.completedDates)
      ? h.completedDates.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
      : [];
    cleanHabits.push({
      id: typeof h.id === 'string' && h.id ? h.id : generateId('hab'),
      title: h.title.trim(),
      category,
      targetNote: typeof h.targetNote === 'string' ? h.targetNote : '',
      completedDates: [...new Set(completedDates)],
      createdAt: typeof h.createdAt === 'string' ? h.createdAt : new Date().toISOString(),
    });
  }

  return {
    ok: true,
    data: {
      version: 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      activities: cleanActivities,
      habits: cleanHabits,
      settings: obj.settings && typeof obj.settings === 'object' ? (obj.settings as Partial<AppSettings>) : {},
    },
  };
}
