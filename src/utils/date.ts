import {Activity} from '../types';

export const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export const THAI_DAYS_FULL = [
  'วันอาทิตย์',
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
];

export const THAI_DAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Local YYYY-MM-DD key */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function formatThaiDateFull(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const buddhistYear = d.getFullYear() + 543;
  return `${THAI_DAYS_FULL[d.getDay()]}ที่ ${d.getDate()} ${THAI_MONTHS[d.getMonth()]} ${buddhistYear}`;
}

export function formatThaiDateShort(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${THAI_MONTHS_SHORT[d.getMonth()]}`;
}

export function formatThaiMonthYear(year: number, monthIndex: number): string {
  return `${THAI_MONTHS[monthIndex]} ${year + 543}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/** Duration in minutes. If end < start, assumes overnight activity (e.g. sleep 23:00 -> 06:30). */
export function getDurationMinutes(startTime: string, endTime: string): number {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  if (end === start) return 0;
  if (end > start) return end - start;
  return 24 * 60 - start + end;
}

export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0 นาที';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} นาที`;
  if (m === 0) return `${h} ชม.`;
  return `${h} ชม. ${m} นาที`;
}

export function formatHoursCompact(minutes: number): string {
  if (minutes <= 0) return '0 ชม.';
  const hours = minutes / 60;
  if (Number.isInteger(hours)) return `${hours} ชม.`;
  return `${hours.toFixed(1)} ชม.`;
}

export function sortActivitiesByTime(list: Activity[]): Activity[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    const diff = timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    if (diff !== 0) return diff;
    return timeToMinutes(a.endTime) - timeToMinutes(b.endTime);
  });
}

/** Returns IDs of activities that overlap with another activity on the same day. */
export function findOverlappingIds(dayActivities: Activity[]): Set<string> {
  const overlapping = new Set<string>();
  const sorted = sortActivitiesByTime(dayActivities);

  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    const aStart = timeToMinutes(a.startTime);
    const aRawEnd = timeToMinutes(a.endTime);
    const aEnd = aRawEnd > aStart ? aRawEnd : 24 * 60;

    for (let j = i + 1; j < sorted.length; j++) {
      const b = sorted[j];
      const bStart = timeToMinutes(b.startTime);
      if (bStart < aEnd) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      } else {
        break;
      }
    }
  }
  return overlapping;
}

/** Get Monday-Sunday week date keys containing the given dateKey */
export function getWeekDates(dateKey: string): string[] {
  const d = parseDateKey(dateKey);
  const day = d.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return Array.from({length: 7}, (_, idx) => {
    const copy = new Date(d);
    copy.setDate(d.getDate() + idx);
    return toDateKey(copy);
  });
}

/** Get past N date keys ending at anchorKey (inclusive), oldest first */
export function getLastNDates(n: number, anchorKey: string = getTodayKey()): string[] {
  return Array.from({length: n}, (_, idx) => addDays(anchorKey, idx - (n - 1)));
}

/** Build 42-cell (6x7) or 35-cell month grid starting on Monday */
export function getMonthGrid(year: number, monthIndex: number): Array<{
  dateKey: string;
  inCurrentMonth: boolean;
  dayNumber: number;
}> {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const startDate = new Date(year, monthIndex, 1 - startOffset, 12, 0, 0);
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0);
  const totalCells = startOffset + lastDayOfMonth.getDate() > 35 ? 42 : 35;

  return Array.from({length: totalCells}, (_, idx) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + idx);
    return {
      dateKey: toDateKey(d),
      inCurrentMonth: d.getMonth() === monthIndex,
      dayNumber: d.getDate(),
    };
  });
}

export function computeStreak(completedDates: string[], todayKey: string = getTodayKey()): {
  current: number;
  best: number;
} {
  const set = new Set(completedDates);
  // Current streak counts backwards from today (or yesterday if today isn't done yet)
  let current = 0;
  let cursor = set.has(todayKey) ? todayKey : addDays(todayKey, -1);
  while (set.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  // Best streak across sorted dates
  const sorted = [...set].sort();
  let best = 0;
  let run = 0;
  let prev = '';
  for (const key of sorted) {
    if (prev && addDays(prev, 1) === key) {
      run++;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = key;
  }

  return {current, best};
}

export function getMinutesUntil(activity: Activity, now: Date): number {
  const today = toDateKey(now);
  if (activity.date !== today) {
    const dayDiff = Math.round(
      (parseDateKey(activity.date).getTime() - parseDateKey(today).getTime()) /
        86400000,
    );
    return dayDiff * 1440 + timeToMinutes(activity.startTime) - (now.getHours() * 60 + now.getMinutes());
  }
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return timeToMinutes(activity.startTime) - nowMinutes;
}

export function formatRelativeCountdown(minutes: number): string {
  if (minutes < -1) {
    const abs = Math.abs(minutes);
    return abs < 60 ? `เริ่มไปแล้ว ${abs} นาที` : `เริ่มไปแล้ว ${Math.floor(abs / 60)} ชม.`;
  }
  if (minutes <= 1) return 'ถึงเวลาแล้ว';
  if (minutes < 60) return `อีก ${minutes} นาที`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `อีก ${h} ชั่วโมง` : `อีก ${h} ชม. ${m} นาที`;
}
