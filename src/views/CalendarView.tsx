import {useMemo, useState} from 'react';
import {ChevronLeft, ChevronRight, Plus} from 'lucide-react';
import {Activity, ActivityStatus, CalendarViewMode} from '../types';
import {CATEGORY_MAP} from '../constants';
import {
  THAI_DAYS_SHORT,
  addDays,
  formatHoursCompact,
  formatThaiDateFull,
  formatThaiDateShort,
  formatThaiMonthYear,
  getDurationMinutes,
  getMonthGrid,
  getTodayKey,
  getWeekDates,
  parseDateKey,
  sortActivitiesByTime,
} from '../utils/date';
import {ActivityRow} from '../components/ActivityRow';

interface CalendarViewProps {
  activities: Activity[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onStatusChange: (id: string, status: ActivityStatus) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (id: string) => void;
  onOpenNewActivity: (dateKey: string) => void;
}

const MONDAY_FIRST_DAYS = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'];

export function CalendarView({
  activities,
  selectedDate,
  onSelectDate,
  onStatusChange,
  onEditActivity,
  onDeleteActivity,
  onOpenNewActivity,
}: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const todayKey = getTodayKey();
  const initialDate = parseDateKey(selectedDate);
  const [cursorYear, setCursorYear] = useState(initialDate.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(initialDate.getMonth());

  // Group activities by date key for fast calendar lookups
  const activitiesByDate = useMemo(() => {
    const map = new Map<string, Activity[]>();
    for (const act of activities) {
      const existing = map.get(act.date) || [];
      existing.push(act);
      map.set(act.date, existing);
    }
    for (const [k, list] of map.entries()) {
      map.set(k, sortActivitiesByTime(list));
    }
    return map;
  }, [activities]);

  const monthGrid = useMemo(
    () => getMonthGrid(cursorYear, cursorMonth),
    [cursorYear, cursorMonth],
  );
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  const selectedDayActivities = activitiesByDate.get(selectedDate) || [];

  const goPrev = () => {
    if (viewMode === 'month') {
      if (cursorMonth === 0) {
        setCursorYear((y) => y - 1);
        setCursorMonth(11);
      } else {
        setCursorMonth((m) => m - 1);
      }
    } else if (viewMode === 'week') {
      const next = addDays(selectedDate, -7);
      onSelectDate(next);
      const d = parseDateKey(next);
      setCursorYear(d.getFullYear());
      setCursorMonth(d.getMonth());
    } else {
      const next = addDays(selectedDate, -1);
      onSelectDate(next);
      const d = parseDateKey(next);
      setCursorYear(d.getFullYear());
      setCursorMonth(d.getMonth());
    }
  };

  const goNext = () => {
    if (viewMode === 'month') {
      if (cursorMonth === 11) {
        setCursorYear((y) => y + 1);
        setCursorMonth(0);
      } else {
        setCursorMonth((m) => m + 1);
      }
    } else if (viewMode === 'week') {
      const next = addDays(selectedDate, 7);
      onSelectDate(next);
      const d = parseDateKey(next);
      setCursorYear(d.getFullYear());
      setCursorMonth(d.getMonth());
    } else {
      const next = addDays(selectedDate, 1);
      onSelectDate(next);
      const d = parseDateKey(next);
      setCursorYear(d.getFullYear());
      setCursorMonth(d.getMonth());
    }
  };

  const goToday = () => {
    const t = parseDateKey(todayKey);
    setCursorYear(t.getFullYear());
    setCursorMonth(t.getMonth());
    onSelectDate(todayKey);
  };

  const headingText =
    viewMode === 'month'
      ? formatThaiMonthYear(cursorYear, cursorMonth)
      : viewMode === 'week'
        ? `${formatThaiDateShort(weekDates[0])} – ${formatThaiDateShort(weekDates[6])}`
        : formatThaiDateFull(selectedDate);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7]">
            ปฏิทินกิจกรรม
          </h1>
          <p className="mt-1 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
            สลับดูแผนชีวิตได้ทั้งรายวัน รายสัปดาห์ และรายเดือน
          </p>
        </div>

        {/* Segmented mode switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#1E232D] self-start sm:self-auto">
          {([
            ['day', 'รายวัน'],
            ['week', 'รายสัปดาห์'],
            ['month', 'รายเดือน'],
          ] as Array<[CalendarViewMode, string]>).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                viewMode === mode
                  ? 'bg-white dark:bg-[#2B3140] text-[#1F242D] dark:text-[#F1F3F7] shadow-xs'
                  : 'text-[#5C6472] dark:text-[#9AA3B2] hover:text-[#1F242D] dark:hover:text-[#F1F3F7]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Navigation Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="ก่อนหน้า"
            className="w-10 h-10 rounded-xl bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="ถัดไป"
            className="w-10 h-10 rounded-xl bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <h2 className="ml-1 text-base sm:text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
            {headingText}
          </h2>
        </div>

        <button
          type="button"
          onClick={goToday}
          className="min-h-[38px] px-3.5 rounded-xl text-xs font-medium bg-[#EDEFF9] dark:bg-[#242A42] text-[#3F4887] dark:text-[#BAC2EF] hover:bg-[#E1E5F7] dark:hover:bg-[#2C3452] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          วันนี้
        </button>
      </div>

      {/* Month View */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <section className="xl:col-span-7 bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-4 sm:p-5">
            <div className="grid grid-cols-7 gap-1 mb-2 text-center">
              {MONDAY_FIRST_DAYS.map((d) => (
                <span
                  key={d}
                  className="text-xs font-medium text-[#6E7684] dark:text-[#8E98A8] py-1"
                >
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthGrid.map((cell) => {
                const list = activitiesByDate.get(cell.dateKey) || [];
                const done = list.filter((a) => a.status === 'done').length;
                const isSelected = cell.dateKey === selectedDate;
                const isToday = cell.dateKey === todayKey;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => onSelectDate(cell.dateKey)}
                    className={`min-h-[58px] sm:min-h-[72px] p-1.5 rounded-2xl flex flex-col items-center justify-start gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${
                      isSelected
                        ? 'bg-[#6374C7] text-white'
                        : isToday
                          ? 'bg-[#EDEFF9] dark:bg-[#242A42] text-[#3F4887] dark:text-[#C5CCF5]'
                          : cell.inCurrentMonth
                            ? 'hover:bg-[#F5F3EE] dark:hover:bg-[#222732] text-[#1F242D] dark:text-[#E5E9F0]'
                            : 'text-[#B5B9C2] dark:text-[#555D6E] hover:bg-[#F5F3EE]/60 dark:hover:bg-[#222732]/60'
                    }`}
                  >
                    <span className="font-display text-sm font-semibold tabular-nums">
                      {cell.dayNumber}
                    </span>

                    {list.length > 0 && (
                      <div className="flex flex-col items-center gap-0.5 mt-auto pb-0.5">
                        <div className="flex items-center justify-center gap-0.5 flex-wrap">
                          {list.slice(0, 4).map((act) => (
                            <span
                              key={act.id}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor: isSelected
                                  ? 'rgba(255,255,255,0.9)'
                                  : CATEGORY_MAP[act.category].hex,
                              }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span
                          className={`hidden sm:inline text-[10px] tabular-nums leading-none ${
                            isSelected
                              ? 'text-white/85'
                              : 'text-[#6E7684] dark:text-[#8E98A8]'
                          }`}
                        >
                          {done}/{list.length}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Date Agenda Panel */}
          <section className="xl:col-span-5 bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EFECE6] dark:border-[#262B36]">
              <div>
                <h3 className="text-base font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                  {formatThaiDateFull(selectedDate)}
                </h3>
                <p className="mt-0.5 text-xs text-[#6E7684] dark:text-[#8E98A8] tabular-nums">
                  {selectedDayActivities.length} กิจกรรม · เวลารวม{' '}
                  {formatHoursCompact(
                    selectedDayActivities.reduce(
                      (sum, a) => sum + getDurationMinutes(a.startTime, a.endTime),
                      0,
                    ),
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenNewActivity(selectedDate)}
                className="min-h-[38px] px-3 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                เพิ่ม
              </button>
            </div>

            {selectedDayActivities.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-[#5C6472] dark:text-[#9AA3B2]">
                  ยังไม่มีกิจกรรมในวันนี้
                </p>
                <button
                  type="button"
                  onClick={() => onOpenNewActivity(selectedDate)}
                  className="mt-3 min-h-[40px] px-4 rounded-xl bg-[#F3F1EC] dark:bg-[#232833] text-xs font-medium text-[#1F242D] dark:text-[#F1F3F7] cursor-pointer"
                >
                  เพิ่มกิจกรรมสำหรับวันนี้
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#F0EDE6] dark:divide-[#242933]">
                {selectedDayActivities.map((act) => (
                  <ActivityRow
                    key={act.id}
                    activity={act}
                    onStatusChange={onStatusChange}
                    onEdit={onEditActivity}
                    onDelete={onDeleteActivity}
                    compact
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDates.map((dk) => {
            const d = parseDateKey(dk);
            const list = activitiesByDate.get(dk) || [];
            const done = list.filter((a) => a.status === 'done').length;
            const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
            const isSelected = dk === selectedDate;
            const isToday = dk === todayKey;

            return (
              <section
                key={dk}
                className={`rounded-2xl p-3.5 flex flex-col gap-3 border transition-colors ${
                  isSelected
                    ? 'bg-[#EDEFF9] dark:bg-[#22273D] border-[#BCC5EC] dark:border-[#39426B]'
                    : 'bg-white dark:bg-[#1A1E26] border-[#EAE7E0] dark:border-[#272C36]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectDate(dk)}
                    className="text-left cursor-pointer"
                  >
                    <p
                      className={`text-xs font-medium ${
                        isToday
                          ? 'text-[#5262B5] dark:text-[#A4B0F5]'
                          : 'text-[#6E7684] dark:text-[#8E98A8]'
                      }`}
                    >
                      {THAI_DAYS_SHORT[d.getDay()]}
                    </p>
                    <p className="font-display text-lg font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
                      {d.getDate()}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenNewActivity(dk)}
                    aria-label={`เพิ่มกิจกรรมวันที่ ${d.getDate()}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#293040] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {list.length > 0 && (
                  <div className="space-y-1">
                    <div className="w-full h-1.5 rounded-full bg-[#EFECE6] dark:bg-[#2B3140] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct === 100 ? '#5BAE88' : '#6374C7',
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#6E7684] dark:text-[#8E98A8] tabular-nums">
                      สำเร็จ {done}/{list.length}
                    </p>
                  </div>
                )}

                <div className="space-y-1.5 flex-1">
                  {list.length === 0 ? (
                    <p className="text-xs text-[#9AA2B1] dark:text-[#5F6778] py-3">ว่าง</p>
                  ) : (
                    list.map((act) => {
                      const cat = CATEGORY_MAP[act.category];
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => onEditActivity(act)}
                          className={`w-full text-left p-2 rounded-xl transition-opacity cursor-pointer ${cat.softBg} ${
                            act.status === 'done' ? 'opacity-60' : 'opacity-100'
                          }`}
                        >
                          <p className={`text-[11px] font-mono tabular-nums ${cat.text}`}>
                            {act.startTime}
                          </p>
                          <p
                            className={`text-xs font-medium leading-snug line-clamp-2 ${cat.text} ${
                              act.status === 'done' ? 'line-through' : ''
                            }`}
                          >
                            {act.title}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <section className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EFECE6] dark:border-[#262B36]">
            <div>
              <h3 className="text-base font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                ตารางกิจกรรมประจำวัน
              </h3>
              <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] mt-0.5 tabular-nums">
                {selectedDayActivities.length} รายการ · เวลารวม{' '}
                {formatHoursCompact(
                  selectedDayActivities.reduce(
                    (sum, a) => sum + getDurationMinutes(a.startTime, a.endTime),
                    0,
                  ),
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenNewActivity(selectedDate)}
              className="min-h-[42px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              เพิ่มกิจกรรม
            </button>
          </div>

          {selectedDayActivities.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#5C6472] dark:text-[#9AA3B2]">
                ไม่มีกิจกรรมที่วางแผนไว้ในวันนี้
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EDE6] dark:divide-[#242933]">
              {selectedDayActivities.map((act) => (
                <ActivityRow
                  key={act.id}
                  activity={act}
                  onStatusChange={onStatusChange}
                  onEdit={onEditActivity}
                  onDelete={onDeleteActivity}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
