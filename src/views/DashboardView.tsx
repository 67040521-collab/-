import {ArrowRight, Check, Clock, Flame, Play, Plus} from 'lucide-react';
import {Activity, ActivityStatus, Habit, NavTab} from '../types';
import {
  CATEGORY_MAP,
  getEncouragementByProgress,
} from '../constants';
import {
  computeStreak,
  findOverlappingIds,
  formatDuration,
  formatHoursCompact,
  formatRelativeCountdown,
  formatThaiDateFull,
  getDurationMinutes,
  getMinutesUntil,
  pad2,
  sortActivitiesByTime,
} from '../utils/date';
import {CategoryIcon} from '../components/CategoryIcon';
import {ProgressRing} from '../components/ProgressRing';
import {ActivityRow} from '../components/ActivityRow';

interface DashboardViewProps {
  now: Date;
  todayKey: string;
  activities: Activity[];
  habits: Habit[];
  displayName: string;
  onStatusChange: (id: string, status: ActivityStatus) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (id: string) => void;
  onOpenNewActivity: (dateKey?: string) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export function DashboardView({
  now,
  todayKey,
  activities,
  habits,
  displayName,
  onStatusChange,
  onEditActivity,
  onDeleteActivity,
  onOpenNewActivity,
  onToggleHabit,
  onNavigate,
}: DashboardViewProps) {
  const todayActivities = sortActivitiesByTime(
    activities.filter((a) => a.date === todayKey),
  );
  const overlappingIds = findOverlappingIds(todayActivities);

  const totalCount = todayActivities.length;
  const doneCount = todayActivities.filter((a) => a.status === 'done').length;
  const inProgressCount = todayActivities.filter((a) => a.status === 'in_progress').length;
  const pendingCount = totalCount - doneCount - inProgressCount;
  const completionPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const totalMinutesToday = todayActivities.reduce(
    (sum, a) => sum + getDurationMinutes(a.startTime, a.endTime),
    0,
  );

  // Determine the current or soonest upcoming unfinished activity
  const unfinishedToday = todayActivities.filter((a) => a.status !== 'done');
  const currentInProgress = unfinishedToday.find((a) => a.status === 'in_progress');
  const nextUpcoming =
    currentInProgress ||
    unfinishedToday.find((a) => getMinutesUntil(a, now) >= -15) ||
    unfinishedToday[0] ||
    null;

  const habitsDoneToday = habits.filter((h) => h.completedDates.includes(todayKey)).length;
  const habitPct = habits.length > 0 ? Math.round((habitsDoneToday / habits.length) * 100) : 0;

  const timeString = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  const greeting =
    now.getHours() < 12
      ? 'สวัสดีตอนเช้า'
      : now.getHours() < 17
        ? 'สวัสดีตอนบ่าย'
        : now.getHours() < 21
          ? 'สวัสดีตอนเย็น'
          : 'ราตรีสวัสดิ์';

  const encouragement = getEncouragementByProgress(completionPct);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top greeting + live clock */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#5C6472] dark:text-[#9AA3B2]">
            {formatThaiDateFull(todayKey)}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7] text-balance">
            {greeting}, {displayName}
          </h1>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-4">
          <div className="text-left sm:text-right">
            <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">เวลาปัจจุบัน</p>
            <p className="font-mono text-xl sm:text-2xl font-semibold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
              {timeString}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenNewActivity(todayKey)}
            className="min-h-[44px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6374C7]"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มกิจกรรม</span>
          </button>
        </div>
      </div>

      {/* Primary Hero Split: Progress Overview + Next Activity Focal Anchor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Progress card */}
        <section className="lg:col-span-5 bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center gap-5">
            <ProgressRing
              percent={completionPct}
              size={112}
              strokeWidth={10}
              sublabel="สำเร็จแล้ว"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-[#1F242D] dark:text-[#F1F3F7] leading-snug text-balance">
                {encouragement.headline}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C6472] dark:text-[#9AA3B2]">
                {encouragement.sub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EFECE6] dark:border-[#262B36]">
            <div>
              <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">เสร็จแล้ว</p>
              <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-[#246A4D] dark:text-[#84D5AF]">
                {doneCount}
                <span className="text-xs font-normal text-[#6E7684] dark:text-[#8E98A8] ml-1">
                  /{totalCount}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">คงเหลือ</p>
              <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
                {pendingCount + inProgressCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">เวลารวม</p>
              <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
                {formatHoursCompact(totalMinutesToday)}
              </p>
            </div>
          </div>
        </section>

        {/* Next Activity Focal Card */}
        <section className="lg:col-span-7 bg-[#EDEFF9] dark:bg-[#202436] border border-[#DCE0F4] dark:border-[#2E344D] rounded-3xl p-6 flex flex-col justify-between gap-5">
          {nextUpcoming ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#46529A] dark:text-[#AEB7EA]">
                    {nextUpcoming.status === 'in_progress'
                      ? 'กำลังดำเนินการอยู่ตอนนี้'
                      : 'กิจกรรมถัดไปที่กำลังจะถึง'}
                  </p>
                  <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#1F242D] dark:text-[#F1F3F7] leading-snug text-balance">
                    {nextUpcoming.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#4A5366] dark:text-[#C0C8DA]">
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium">
                      <Clock className="w-4 h-4 shrink-0" />
                      {nextUpcoming.startTime}–{nextUpcoming.endTime}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_MAP[nextUpcoming.category].label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatDuration(
                        getDurationMinutes(nextUpcoming.startTime, nextUpcoming.endTime),
                      )}
                    </span>
                  </div>
                  {nextUpcoming.notes && (
                    <p className="mt-2.5 text-sm text-[#545E73] dark:text-[#A9B2C7] leading-relaxed line-clamp-2">
                      {nextUpcoming.notes}
                    </p>
                  )}
                </div>

                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    CATEGORY_MAP[nextUpcoming.category].softBg
                  } ${CATEGORY_MAP[nextUpcoming.category].text}`}
                >
                  <CategoryIcon category={nextUpcoming.category} className="w-6 h-6" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D7DCF0] dark:border-[#2F3652]">
                <span className="text-sm font-medium text-[#3F4887] dark:text-[#BAC2EF] tabular-nums">
                  {nextUpcoming.status === 'in_progress'
                    ? 'โฟกัสกับสิ่งตรงหน้าให้เต็มที่นะ'
                    : formatRelativeCountdown(getMinutesUntil(nextUpcoming, now))}
                </span>

                <div className="flex items-center gap-2">
                  {nextUpcoming.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onStatusChange(nextUpcoming.id, 'in_progress')}
                      className="min-h-[42px] px-4 rounded-xl bg-white dark:bg-[#2B314A] text-[#3F4887] dark:text-[#D1D7F5] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#F7F8FD] dark:hover:bg-[#343B59] transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      เริ่มทำเลย
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStatusChange(nextUpcoming.id, 'done')}
                    className="min-h-[42px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    ทำเสร็จแล้ว
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-start justify-center h-full py-2">
              <p className="text-xs font-medium text-[#46529A] dark:text-[#AEB7EA]">
                สถานะตารางวันนี้
              </p>
              <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#1F242D] dark:text-[#F1F3F7]">
                {totalCount > 0
                  ? 'คุณทำครบทุกกิจกรรมของวันนี้แล้ว'
                  : 'ยังไม่มีกิจกรรมที่วางแผนไว้สำหรับวันนี้'}
              </h2>
              <p className="mt-2 text-sm text-[#545E73] dark:text-[#A9B2C7] leading-relaxed">
                {totalCount > 0
                  ? 'ใช้เวลาที่เหลือพักผ่อน หรือเพิ่มแผนสำหรับวันพรุ่งนี้ล่วงหน้าได้เลย'
                  : 'ลองเพิ่มกิจกรรมแรก เช่น เวลาเรียน กินข้าว ออกกำลังกาย หรือเวลานอน'}
              </p>
              <button
                type="button"
                onClick={() => onOpenNewActivity(todayKey)}
                className="mt-5 min-h-[42px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                เพิ่มกิจกรรมวันนี้
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Main Content Split: Today's Schedule + Habits Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Today's full activity list */}
        <section className="lg:col-span-8 bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFECE6] dark:border-[#262B36]">
            <div>
              <h2 className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                ตารางกิจกรรมวันนี้
              </h2>
              <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] mt-0.5 tabular-nums">
                ทั้งหมด {totalCount} กิจกรรม · จัดเรียงตามเวลาอัตโนมัติ
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-sm font-medium text-[#5262B5] dark:text-[#A4B0F5] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              จัดการทั้งหมด
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {todayActivities.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#5C6472] dark:text-[#9AA3B2]">
                ยังไม่มีกิจกรรมในวันนี้
              </p>
              <button
                type="button"
                onClick={() => onOpenNewActivity(todayKey)}
                className="mt-4 min-h-[42px] px-4 rounded-xl bg-[#F3F1EC] dark:bg-[#232833] text-[#1F242D] dark:text-[#F1F3F7] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#E7E3DA] dark:hover:bg-[#2D3342] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                เพิ่มกิจกรรมแรก
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EDE6] dark:divide-[#242933]">
              {todayActivities.map((activity) => (
                <ActivityRow
                  key={activity.id}
                  activity={activity}
                  isOverlapping={overlappingIds.has(activity.id)}
                  onStatusChange={onStatusChange}
                  onEdit={onEditActivity}
                  onDelete={onDeleteActivity}
                  compact
                />
              ))}
            </div>
          )}
        </section>

        {/* Right column: Habits checklist + Quick summary */}
        <div className="lg:col-span-4 space-y-5">
          <section className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFECE6] dark:border-[#262B36]">
              <div>
                <h2 className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                  นิสัยวันนี้
                </h2>
                <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] mt-0.5 tabular-nums">
                  ทำได้ {habitsDoneToday}/{habits.length} ({habitPct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="text-sm font-medium text-[#5262B5] dark:text-[#A4B0F5] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                ดูทั้งหมด
              </button>
            </div>

            {habits.length === 0 ? (
              <p className="py-6 text-sm text-[#5C6472] dark:text-[#9AA3B2] text-center">
                ยังไม่มีนิสัยที่ติดตาม
              </p>
            ) : (
              <div className="divide-y divide-[#F0EDE6] dark:divide-[#242933]">
                {habits.map((habit) => {
                  const checked = habit.completedDates.includes(todayKey);
                  const streak = computeStreak(habit.completedDates, todayKey).current;
                  return (
                    <button
                      key={habit.id}
                      type="button"
                      onClick={() => onToggleHabit(habit.id, todayKey)}
                      className="w-full py-3 flex items-center gap-3 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#1F242E] -mx-2 px-2 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7]"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#67B892] text-white border border-[#67B892]'
                            : 'border border-[#C9C4B8] dark:border-[#3D4555]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium truncate ${
                            checked
                              ? 'line-through text-[#6E7684] dark:text-[#7E8798]'
                              : 'text-[#1F242D] dark:text-[#F1F3F7]'
                          }`}
                        >
                          {habit.title}
                        </p>
                        {habit.targetNote && (
                          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] truncate">
                            {habit.targetNote}
                          </p>
                        )}
                      </div>
                      {streak > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#9A5328] dark:text-[#F6C4A2] tabular-nums shrink-0">
                          <Flame className="w-3.5 h-3.5" />
                          {streak}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Compact shortcut cards to Calendar and Statistics */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="p-4 rounded-2xl bg-[#E8F6F0] dark:bg-[#1C332B] text-left hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67B892]"
            >
              <p className="text-sm font-semibold text-[#1E5840] dark:text-[#A6E5C7]">
                ปฏิทิน
              </p>
              <p className="mt-1 text-xs text-[#316B53] dark:text-[#89CAAE]">
                ดูแผนรายสัปดาห์และรายเดือน
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="p-4 rounded-2xl bg-[#EAF3FC] dark:bg-[#1E2E3F] text-left hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CA6DE]"
            >
              <p className="text-sm font-semibold text-[#1E4F80] dark:text-[#A4CEFA]">
                สถิติชีวิต
              </p>
              <p className="mt-1 text-xs text-[#2F6396] dark:text-[#89B7E8]">
                สรุปเวลาและกราฟความสม่ำเสมอ
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
