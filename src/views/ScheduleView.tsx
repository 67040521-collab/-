import {useMemo, useState} from 'react';
import {AlertCircle, ChevronLeft, ChevronRight, Plus, Search, X} from 'lucide-react';
import {Activity, ActivityStatus, CategoryId} from '../types';
import {CATEGORIES, STATUS_OPTIONS} from '../constants';
import {
  THAI_DAYS_SHORT,
  addDays,
  findOverlappingIds,
  formatHoursCompact,
  formatThaiDateFull,
  getDurationMinutes,
  getTodayKey,
  getWeekDates,
  parseDateKey,
  sortActivitiesByTime,
} from '../utils/date';
import {ActivityRow} from '../components/ActivityRow';

interface ScheduleViewProps {
  activities: Activity[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onStatusChange: (id: string, status: ActivityStatus) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (id: string) => void;
  onDuplicateTomorrow: (activity: Activity) => void;
  onOpenNewActivity: (dateKey: string) => void;
}

export function ScheduleView({
  activities,
  selectedDate,
  onSelectDate,
  onStatusChange,
  onEditActivity,
  onDeleteActivity,
  onDuplicateTomorrow,
  onOpenNewActivity,
}: ScheduleViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const todayKey = getTodayKey();
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const dayActivities = useMemo(
    () => sortActivitiesByTime(activities.filter((a) => a.date === selectedDate)),
    [activities, selectedDate],
  );

  const overlappingIds = useMemo(() => findOverlappingIds(dayActivities), [dayActivities]);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dayActivities.filter((a) => {
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (q && !a.title.toLowerCase().includes(q) && !a.notes.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [dayActivities, categoryFilter, statusFilter, searchQuery]);

  const doneCount = dayActivities.filter((a) => a.status === 'done').length;
  const totalCount = dayActivities.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const totalMinutes = dayActivities.reduce(
    (sum, a) => sum + getDurationMinutes(a.startTime, a.endTime),
    0,
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7]">
            ตารางเวลาประจำวัน
          </h1>
          <p className="mt-1 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
            {formatThaiDateFull(selectedDate)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="เลือกวันที่"
            value={selectedDate}
            onChange={(e) => e.target.value && onSelectDate(e.target.value)}
            className="h-11 px-3 rounded-xl bg-white dark:bg-[#1A1E26] border border-[#E2DED5] dark:border-[#2C3340] text-sm font-mono tabular-nums text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
          />
          <button
            type="button"
            onClick={() => onOpenNewActivity(selectedDate)}
            className="min-h-[44px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มกิจกรรม</span>
          </button>
        </div>
      </div>

      {/* Horizontal 7-day selector */}
      <section className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, -7))}
            aria-label="สัปดาห์ก่อนหน้า"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(todayKey)}
            className="text-xs font-medium text-[#5262B5] dark:text-[#A4B0F5] hover:underline cursor-pointer"
          >
            {selectedDate === todayKey ? 'กำลังดูวันนี้อยู่' : 'กลับไปวันนี้'}
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, 7))}
            aria-label="สัปดาห์ถัดไป"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekDates.map((dk) => {
            const d = parseDateKey(dk);
            const active = dk === selectedDate;
            const isToday = dk === todayKey;
            const count = activities.filter((a) => a.date === dk).length;

            return (
              <button
                key={dk}
                type="button"
                onClick={() => onSelectDate(dk)}
                className={`min-h-[68px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${
                  active
                    ? 'bg-[#6374C7] text-white'
                    : isToday
                      ? 'bg-[#EDEFF9] dark:bg-[#242A42] text-[#3F4887] dark:text-[#C0C8F5] hover:bg-[#E2E6F7] dark:hover:bg-[#2B324D]'
                      : 'hover:bg-[#F5F3EE] dark:hover:bg-[#222732] text-[#1F242D] dark:text-[#E5E9F0]'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    active ? 'text-white/85' : 'text-[#6E7684] dark:text-[#8E98A8]'
                  }`}
                >
                  {THAI_DAYS_SHORT[d.getDay()]}
                </span>
                <span className="font-display text-base font-bold tabular-nums">
                  {d.getDate()}
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    count > 0
                      ? active
                        ? 'bg-white'
                        : 'bg-[#6374C7] dark:bg-[#94A2EB]'
                      : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Inline progress bar for the day */}
        <div className="mt-4 pt-3 border-t border-[#EFECE6] dark:border-[#262B36] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6472] dark:text-[#9AA3B2]">
          <div className="flex items-center gap-2 tabular-nums">
            <span>สำเร็จ {pct}%</span>
            <span aria-hidden="true">·</span>
            <span>
              {doneCount}/{totalCount} กิจกรรม
            </span>
            <span aria-hidden="true">·</span>
            <span>เวลารวม {formatHoursCompact(totalMinutes)}</span>
          </div>
          <div className="w-full sm:w-44 h-2 rounded-full bg-[#EFECE6] dark:bg-[#262B36] overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${pct}%`,
                backgroundColor: pct === 100 ? '#5BAE88' : '#6374C7',
              }}
            />
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8E95A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อกิจกรรมหรือรายละเอียด..."
            className="w-full h-10 pl-10 pr-9 rounded-xl bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] text-sm text-[#1F242D] dark:text-[#F1F3F7] placeholder:text-[#8E95A2] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-[#8E95A2] hover:bg-[#F3F1EC] dark:hover:bg-[#262B36]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status segmented control */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#1E232D] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-[#2B3140] text-[#1F242D] dark:text-[#F1F3F7] shadow-xs'
                : 'text-[#5C6472] dark:text-[#9AA3B2]'
            }`}
          >
            ทั้งหมด
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                statusFilter === opt.id
                  ? 'bg-white dark:bg-[#2B3140] text-[#1F242D] dark:text-[#F1F3F7] shadow-xs'
                  : 'text-[#5C6472] dark:text-[#9AA3B2]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            categoryFilter === 'all'
              ? 'bg-[#1F242D] dark:bg-[#F1F3F7] text-white dark:text-[#111318]'
              : 'bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833]'
          }`}
        >
          ทุกประเภท
        </button>
        {CATEGORIES.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? `${cat.softBg} ${cat.text} ring-2 ${cat.ring}`
                  : 'bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Overlap alert */}
      {overlappingIds.size > 0 && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FEF5E7] dark:bg-[#332718] text-[#9A5311] dark:text-[#F6C88C] text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>พบกิจกรรมที่มีช่วงเวลาซ้อนทับกันในวันนี้ ลองปรับเวลาเพื่อให้ตารางชัดเจนขึ้นนะ</span>
        </div>
      )}

      {/* Activity list */}
      <section className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl px-5 sm:px-6 py-2">
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-base font-medium text-[#1F242D] dark:text-[#F1F3F7]">
              {dayActivities.length === 0
                ? 'ยังไม่มีกิจกรรมในวันนี้'
                : 'ไม่พบกิจกรรมที่ตรงกับตัวกรอง'}
            </p>
            <p className="mt-1 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
              {dayActivities.length === 0
                ? 'เริ่มวางแผนวันดี ๆ ด้วยการเพิ่มกิจกรรมแรกของคุณ'
                : 'ลองล้างคำค้นหาหรือเปลี่ยนตัวกรองประเภทและสถานะ'}
            </p>
            {dayActivities.length === 0 ? (
              <button
                type="button"
                onClick={() => onOpenNewActivity(selectedDate)}
                className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                เพิ่มกิจกรรมในวันนี้
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 min-h-[40px] px-4 rounded-xl bg-[#F3F1EC] dark:bg-[#232833] text-sm font-medium text-[#1F242D] dark:text-[#F1F3F7] cursor-pointer"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#F0EDE6] dark:divide-[#242933]">
            {filteredActivities.map((activity) => (
              <ActivityRow
                key={activity.id}
                activity={activity}
                isOverlapping={overlappingIds.has(activity.id)}
                onStatusChange={onStatusChange}
                onEdit={onEditActivity}
                onDelete={onDeleteActivity}
                onDuplicateTomorrow={onDuplicateTomorrow}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
