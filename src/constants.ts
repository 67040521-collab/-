import {
  ActivityStatus,
  CategoryId,
} from './types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  /** Hex color used in SVG charts & timeline markers */
  hex: string;
  hexDark: string;
  /** Soft pastel surface & high-contrast text classes */
  softBg: string;
  text: string;
  ring: string;
  dot: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'meal',
    label: 'กินข้าว',
    shortLabel: 'อาหาร',
    hex: '#E59A6E',
    hexDark: '#F0AE85',
    softBg: 'bg-[#FDF1E8] dark:bg-[#3A281E]',
    text: 'text-[#9A5328] dark:text-[#F6C4A2]',
    ring: 'ring-[#E59A6E]/40',
    dot: 'bg-[#E59A6E]',
  },
  {
    id: 'study',
    label: 'เรียนหนังสือ',
    shortLabel: 'เรียน',
    hex: '#6CA6DE',
    hexDark: '#82B8EB',
    softBg: 'bg-[#EAF3FC] dark:bg-[#1E2E3F]',
    text: 'text-[#285E94] dark:text-[#A4CEFA]',
    ring: 'ring-[#6CA6DE]/40',
    dot: 'bg-[#6CA6DE]',
  },
  {
    id: 'homework',
    label: 'ทำการบ้าน',
    shortLabel: 'การบ้าน',
    hex: '#9A84D6',
    hexDark: '#B3A0E8',
    softBg: 'bg-[#F1EDFA] dark:bg-[#2B253E]',
    text: 'text-[#5A429A] dark:text-[#CFC2F5]',
    ring: 'ring-[#9A84D6]/40',
    dot: 'bg-[#9A84D6]',
  },
  {
    id: 'exercise',
    label: 'ออกกำลังกาย',
    shortLabel: 'ออกกำลัง',
    hex: '#67B892',
    hexDark: '#7DCEAA',
    softBg: 'bg-[#E8F6F0] dark:bg-[#1C332B]',
    text: 'text-[#246A4D] dark:text-[#9BE0C0]',
    ring: 'ring-[#67B892]/40',
    dot: 'bg-[#67B892]',
  },
  {
    id: 'work',
    label: 'ทำงาน',
    shortLabel: 'งาน',
    hex: '#5D87A8',
    hexDark: '#79A5C7',
    softBg: 'bg-[#EAF0F6] dark:bg-[#1F2C38]',
    text: 'text-[#2F5370] dark:text-[#A9C6DE]',
    ring: 'ring-[#5D87A8]/40',
    dot: 'bg-[#5D87A8]',
  },
  {
    id: 'rest',
    label: 'พักผ่อน',
    shortLabel: 'พักผ่อน',
    hex: '#84B59F',
    hexDark: '#99C9B3',
    softBg: 'bg-[#EEF5F1] dark:bg-[#20302A]',
    text: 'text-[#366450] dark:text-[#B2DBC8]',
    ring: 'ring-[#84B59F]/40',
    dot: 'bg-[#84B59F]',
  },
  {
    id: 'sleep',
    label: 'นอนหลับ',
    shortLabel: 'นอน',
    hex: '#7C85C4',
    hexDark: '#969FDA',
    softBg: 'bg-[#EDEFF9] dark:bg-[#242840]',
    text: 'text-[#3F4887] dark:text-[#BDC3EE]',
    ring: 'ring-[#7C85C4]/40',
    dot: 'bg-[#7C85C4]',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>,
);

export const STATUS_OPTIONS: Array<{
  id: ActivityStatus;
  label: string;
  softBg: string;
  text: string;
}> = [
  {
    id: 'pending',
    label: 'ยังไม่เริ่ม',
    softBg: 'bg-[#F3F1EC] dark:bg-[#262B36]',
    text: 'text-[#5C6472] dark:text-[#B0B8C7]',
  },
  {
    id: 'in_progress',
    label: 'กำลังทำ',
    softBg: 'bg-[#EAF3FC] dark:bg-[#1E2E3F]',
    text: 'text-[#285E94] dark:text-[#A4CEFA]',
  },
  {
    id: 'done',
    label: 'เสร็จแล้ว',
    softBg: 'bg-[#E8F6F0] dark:bg-[#1C332B]',
    text: 'text-[#246A4D] dark:text-[#9BE0C0]',
  },
];

export const STATUS_MAP = STATUS_OPTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ActivityStatus, (typeof STATUS_OPTIONS)[number]>,
);

export const REMINDER_OPTIONS: Array<{value: number | null; label: string}> = [
  {value: null, label: 'ไม่แจ้งเตือน'},
  {value: 0, label: 'เมื่อถึงเวลาเริ่ม'},
  {value: 5, label: 'ก่อน 5 นาที'},
  {value: 10, label: 'ก่อน 10 นาที'},
  {value: 15, label: 'ก่อน 15 นาที'},
  {value: 30, label: 'ก่อน 30 นาที'},
  {value: 60, label: 'ก่อน 1 ชั่วโมง'},
];

export const ENCOURAGEMENT_MESSAGES = [
  'เยี่ยมมากเลย! ก้าวเล็ก ๆ ทุกวันสร้างวินัยที่ยิ่งใหญ่',
  'เก่งมาก! ทำตามแผนได้สำเร็จอีกหนึ่งกิจกรรมแล้ว',
  'ภูมิใจในตัวเองได้เลย คุณจัดการเวลาได้ดีมาก',
  'ไปต่ออีกนิดนะ ความสม่ำเสมอคือกุญแจของความสำเร็จ',
  'สุดยอด! พักหายใจสักครู่ แล้วลุยกิจกรรมต่อไปอย่างสบายใจ',
];

export function getEncouragementByProgress(percent: number): {
  headline: string;
  sub: string;
} {
  if (percent === 100) {
    return {
      headline: 'ครบ 100% แล้ววันนี้ เก่งที่สุดเลย',
      sub: 'คุณทำทุกกิจกรรมตามแผนได้ครบถ้วน อย่าลืมให้รางวัลตัวเองและพักผ่อนให้เพียงพอนะ',
    };
  }
  if (percent >= 75) {
    return {
      headline: 'ใกล้ถึงเส้นชัยแล้ว อีกนิดเดียวเท่านั้น',
      sub: 'ความตั้งใจของคุณวันนี้สุดยอดมาก เหลืออีกไม่กี่รายการก็จะครบทั้งวันแล้ว',
    };
  }
  if (percent >= 50) {
    return {
      headline: 'เกินครึ่งทางแล้ว ทำได้ดีมากเลย',
      sub: 'จังหวะชีวิตกำลังลงตัวสุด ๆ ค่อย ๆ ไปทีละขั้นนะ',
    };
  }
  if (percent > 0) {
    return {
      headline: 'เริ่มต้นได้สวยมากเลยวันนี้',
      sub: 'ทุกความสำเร็จเริ่มจากกิจกรรมแรกที่ลงมือทำ ลุยต่อไปกันเถอะ',
    };
  }
  return {
    headline: 'พร้อมเริ่มต้นวันดี ๆ กันหรือยัง?',
    sub: 'เลือกทำกิจกรรมแรกที่ง่ายที่สุดเพื่อสร้างแรงส่งให้ทั้งวันของคุณ',
  };
}
