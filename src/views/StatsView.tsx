import {useMemo, useState} from 'react';
import {Activity, CategoryId, Habit} from '../types';
import {CATEGORIES, CATEGORY_MAP} from '../constants';
import {
  THAI_DAYS_SHORT,
  computeStreak,
  formatDuration,
  formatHoursCompact,
  getDurationMinutes,
  getLastNDates,
  getTodayKey,
  parseDateKey,
} from '../utils/date';
import {CategoryIcon} from '../components/CategoryIcon';

interface StatsViewProps {
  activities: Activity[];
  habits: Habit[];
  isDark: boolean;
}

type StatsRange = 'today' | '7d' | '30d';

export function StatsView({activities, habits, isDark}: StatsViewProps) {
  const [range, setRange] = useState<StatsRange>('7d');
  const [hoveredCat, setHoveredCat] = useState<CategoryId | null>(null);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const todayKey = getTodayKey();
  const dateSet = useMemo(() => {
    const keys =
      range === 'today'
        ? [todayKey]
        : range === '7d'
          ? getLastNDates(7, todayKey)
          : getLastNDates(30, todayKey);
    return new Set(keys);
  }, [range, todayKey]);

  const scopedActivities = useMemo(
    () => activities.filter((a) => dateSet.has(a.date)),
    [activities, dateSet],
  );

  const totalActivities = scopedActivities.length;
  const doneActivities = scopedActivities.filter((a) => a.status === 'done').length;
  const completionRate =
    totalActivities > 0 ? Math.round((doneActivities / totalActivities) * 100) : 0;

  const totalMinutes = useMemo(
    () =>
      scopedActivities.reduce(
        (sum, a) => sum + getDurationMinutes(a.startTime, a.endTime),
        0,
      ),
    [scopedActivities],
  );

  // Category breakdown
  const categoryStats = useMemo(() => {
    const totals = new Map<CategoryId, {minutes: number; count: number; done: number}>();
    for (const act of scopedActivities) {
      const prev = totals.get(act.category) || {minutes: 0, count: 0, done: 0};
      totals.set(act.category, {
        minutes: prev.minutes + getDurationMinutes(act.startTime, act.endTime),
        count: prev.count + 1,
        done: prev.done + (act.status === 'done' ? 1 : 0),
      });
    }
    return CATEGORIES.map((cat) => {
      const entry = totals.get(cat.id) || {minutes: 0, count: 0, done: 0};
      return {
        category: cat,
        ...entry,
        share: totalMinutes > 0 ? Math.round((entry.minutes / totalMinutes) * 100) : 0,
      };
    })
      .filter((x) => x.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes);
  }, [scopedActivities, totalMinutes]);

  const topCategory = categoryStats[0] || null;

  // Last 7 days daily breakdown chart data
  const last7 = useMemo(() => getLastNDates(7, todayKey), [todayKey]);
  const weeklyBars = useMemo(() => {
    return last7.map((dk) => {
      const dayList = activities.filter((a) => a.date === dk);
      const mins = dayList.reduce(
        (sum, a) => sum + getDurationMinutes(a.startTime, a.endTime),
        0,
      );
      const doneMins = dayList
        .filter((a) => a.status === 'done')
        .reduce((sum, a) => sum + getDurationMinutes(a.startTime, a.endTime), 0);
      const doneCnt = dayList.filter((a) => a.status === 'done').length;
      const pct = dayList.length > 0 ? Math.round((doneCnt / dayList.length) * 100) : 0;
      const d = parseDateKey(dk);
      return {
        dateKey: dk,
        label: THAI_DAYS_SHORT[d.getDay()],
        dayNum: d.getDate(),
        totalHours: mins / 60,
        doneHours: doneMins / 60,
        totalMinutes: mins,
        doneMinutes: doneMins,
        count: dayList.length,
        doneCount: doneCnt,
        pct,
      };
    });
  }, [activities, last7]);

  const maxWeeklyHours = Math.max(4, ...weeklyBars.map((b) => Math.ceil(b.totalHours)));

  // Habit consistency across selected range
  const rangeDates = useMemo(() => [...dateSet], [dateSet]);
  const habitStats = useMemo(() => {
    return habits
      .map((h) => {
        const hits = rangeDates.filter((dk) => h.completedDates.includes(dk)).length;
        const rate = rangeDates.length > 0 ? Math.round((hits / rangeDates.length) * 100) : 0;
        const streak = computeStreak(h.completedDates, todayKey);
        return {habit: h, hits, total: rangeDates.length, rate, streak};
      })
      .sort((a, b) => b.rate - a.rate);
  }, [habits, rangeDates, todayKey]);

  const avgHabitRate =
    habitStats.length > 0
      ? Math.round(habitStats.reduce((sum, x) => sum + x.rate, 0) / habitStats.length)
      : 0;

  // Donut SVG geometry
  const donutSize = 188;
  const donutStroke = 24;
  const radius = (donutSize - donutStroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const activeCategoryHover = hoveredCat
    ? categoryStats.find((x) => x.category.id === hoveredCat)
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Range Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7]">
            สถิติการใช้ชีวิต
          </h1>
          <p className="mt-1 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
            เห็นภาพรวมการใช้เวลาและวินัยของคุณในแต่ละช่วง
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#1E232D] self-start sm:self-auto">
          {([
            ['today', 'วันนี้'],
            ['7d', '7 วันล่าสุด'],
            ['30d', '30 วันล่าสุด'],
          ] as Array<[StatsRange, string]>).map(([r, label]) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                range === r
                  ? 'bg-white dark:bg-[#2B3140] text-[#1F242D] dark:text-[#F1F3F7] shadow-xs'
                  : 'text-[#5C6472] dark:text-[#9AA3B2] hover:text-[#1F242D] dark:hover:text-[#F1F3F7]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">เวลารวมตามแผน</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
            {formatHoursCompact(totalMinutes)}
          </p>
          <p className="mt-1 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
            {totalActivities} กิจกรรม
          </p>
        </div>

        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">อัตราทำสำเร็จ</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#246A4D] dark:text-[#84D5AF]">
            {completionRate}%
          </p>
          <p className="mt-1 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
            สำเร็จ {doneActivities}/{totalActivities} รายการ
          </p>
        </div>

        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">ความสม่ำเสมอนิสัย</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#5262B5] dark:text-[#A4B0F5]">
            {avgHabitRate}%
          </p>
          <p className="mt-1 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
            เฉลี่ยจาก {habits.length} นิสัย
          </p>
        </div>

        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">หมวดที่ใช้เวลามากสุด</p>
          <p className="mt-1 font-display text-xl font-bold text-[#1F242D] dark:text-[#F1F3F7] truncate">
            {topCategory ? topCategory.category.label : '—'}
          </p>
          <p className="mt-1 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
            {topCategory ? `${formatHoursCompact(topCategory.minutes)} (${topCategory.share}%)` : 'ยังไม่มีข้อมูล'}
          </p>
        </div>
      </div>

      {/* Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Category Donut Chart */}
        <section className="lg:col-span-5 bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6 flex flex-col">
          <h2 className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
            สัดส่วนเวลาตามประเภท
          </h2>
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] mt-0.5">
            แตะหรือชี้ที่สีเพื่อดูรายละเอียด
          </p>

          {categoryStats.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-12 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
              ยังไม่มีข้อมูลกิจกรรมในช่วงเวลานี้
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-6 flex-1">
              <div className="relative" style={{width: donutSize, height: donutSize}}>
                <svg
                  width={donutSize}
                  height={donutSize}
                  viewBox={`0 0 ${donutSize} ${donutSize}`}
                  className="-rotate-90"
                >
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={radius}
                    fill="none"
                    stroke={isDark ? '#262B36' : '#EFECE6'}
                    strokeWidth={donutStroke}
                  />
                  {(() => {
                    let cumulative = 0;
                    return categoryStats.map((item) => {
                      const fraction = totalMinutes > 0 ? item.minutes / totalMinutes : 0;
                      const dash = fraction * circumference;
                      const offset = -cumulative * circumference;
                      cumulative += fraction;
                      const color = isDark ? item.category.hexDark : item.category.hex;
                      const isActive = hoveredCat === item.category.id;
                      return (
                        <circle
                          key={item.category.id}
                          cx={donutSize / 2}
                          cy={donutSize / 2}
                          r={radius}
                          fill="none"
                          stroke={color}
                          strokeWidth={isActive ? donutStroke + 5 : donutStroke}
                          strokeDasharray={`${Math.max(dash - 2, 1)} ${circumference}`}
                          strokeDashoffset={offset}
                          className="transition-all duration-200 cursor-pointer"
                          onMouseEnter={() => setHoveredCat(item.category.id)}
                          onMouseLeave={() => setHoveredCat(null)}
                          onClick={() =>
                            setHoveredCat(isActive ? null : item.category.id)
                          }
                        />
                      );
                    });
                  })()}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                  <span className="font-display text-xl font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
                    {activeCategoryHover
                      ? `${activeCategoryHover.share}%`
                      : formatHoursCompact(totalMinutes)}
                  </span>
                  <span className="text-xs text-[#6E7684] dark:text-[#8E98A8] truncate max-w-[110px]">
                    {activeCategoryHover
                      ? activeCategoryHover.category.label
                      : 'เวลารวม'}
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2.5">
                {categoryStats.map((item) => {
                  const isActive = hoveredCat === item.category.id;
                  return (
                    <button
                      key={item.category.id}
                      type="button"
                      onMouseEnter={() => setHoveredCat(item.category.id)}
                      onMouseLeave={() => setHoveredCat(null)}
                      onClick={() =>
                        setHoveredCat(isActive ? null : item.category.id)
                      }
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F3F1EC] dark:bg-[#232833]'
                          : 'hover:bg-[#FAF9F6] dark:hover:bg-[#1F242E]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{
                            backgroundColor: isDark
                              ? item.category.hexDark
                              : item.category.hex,
                          }}
                        />
                        <span className="text-sm text-[#1F242D] dark:text-[#E5E9F0] truncate">
                          {item.category.label}
                        </span>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#5C6472] dark:text-[#9AA3B2] shrink-0">
                        {formatDuration(item.minutes)} · {item.share}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Weekly Hours Bar Chart */}
        <section className="lg:col-span-7 bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                กราฟชั่วโมงกิจกรรม 7 วันล่าสุด
              </h2>
              <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] mt-0.5">
                เปรียบเทียบเวลาตามแผนกับเวลาที่ทำสำเร็จจริง
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#5C6472] dark:text-[#9AA3B2]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D8DDF2] dark:bg-[#313854]" />
                ตามแผน
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#6374C7]" />
                ทำเสร็จ
              </span>
            </div>
          </div>

          <div className="mt-6 flex-1 flex flex-col justify-end min-h-[240px]">
            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-[200px] pt-6">
              {weeklyBars.map((bar) => {
                const planPct = Math.min(100, (bar.totalHours / maxWeeklyHours) * 100);
                const donePct = Math.min(100, (bar.doneHours / maxWeeklyHours) * 100);
                const isHovered = hoveredDay === bar.dateKey;
                const isToday = bar.dateKey === todayKey;

                return (
                  <div
                    key={bar.dateKey}
                    className="relative flex flex-col items-center h-full justify-end cursor-pointer"
                    onMouseEnter={() => setHoveredDay(bar.dateKey)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() => setHoveredDay(isHovered ? null : bar.dateKey)}
                  >
                    {isHovered && (
                      <div className="absolute -top-2 -translate-y-full z-10 px-2.5 py-1.5 rounded-xl bg-[#1F242D] dark:bg-[#F1F3F7] text-white dark:text-[#111318] text-[11px] whitespace-nowrap shadow-md pointer-events-none tabular-nums">
                        <p className="font-semibold">
                          เสร็จ {bar.doneCount}/{bar.count} ({bar.pct}%)
                        </p>
                        <p className="opacity-85">
                          {formatHoursCompact(bar.doneMinutes)} / {formatHoursCompact(bar.totalMinutes)}
                        </p>
                      </div>
                    )}

                    <div className="w-full max-w-[44px] h-full flex items-end justify-center relative">
                      {/* Planned bar */}
                      <div
                        className="w-full rounded-t-xl bg-[#E1E5F5] dark:bg-[#2A3046] transition-all duration-300 relative overflow-hidden"
                        style={{height: `${bar.totalHours > 0 ? Math.max(planPct, 6) : 2}%`}}
                      >
                        {/* Completed overlay bar */}
                        <div
                          className="absolute bottom-0 left-0 right-0 rounded-t-lg transition-all duration-300"
                          style={{
                            height:
                              bar.totalHours > 0
                                ? `${Math.min(100, (donePct / Math.max(planPct, 1)) * 100)}%`
                                : '0%',
                            backgroundColor: bar.pct === 100 ? '#67B892' : '#6374C7',
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 text-center">
                      <p
                        className={`text-xs font-medium ${
                          isToday
                            ? 'text-[#5262B5] dark:text-[#A4B0F5]'
                            : 'text-[#6E7684] dark:text-[#8E98A8]'
                        }`}
                      >
                        {bar.label}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-[#8E95A2]">
                        {bar.dayNum}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Completion Percentage Strip */}
          <div className="mt-5 pt-4 border-t border-[#EFECE6] dark:border-[#262B36] grid grid-cols-7 gap-2 text-center">
            {weeklyBars.map((bar) => (
              <div key={`pct_${bar.dateKey}`}>
                <p className="text-xs font-mono tabular-nums font-medium text-[#1F242D] dark:text-[#E5E9F0]">
                  {bar.count > 0 ? `${bar.pct}%` : '—'}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Habit Consistency Table */}
      <section className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
          ความสม่ำเสมอในการทำนิสัย
        </h2>
        <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] mt-0.5">
          สรุปอัตราความสำเร็จในช่วง{' '}
          {range === 'today' ? 'วันนี้' : range === '7d' ? '7 วันล่าสุด' : '30 วันล่าสุด'}
        </p>

        {habitStats.length === 0 ? (
          <p className="py-8 text-sm text-center text-[#5C6472] dark:text-[#9AA3B2]">
            ยังไม่มีนิสัยที่ติดตาม
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#F0EDE6] dark:divide-[#242933]">
            {habitStats.map(({habit, hits, total, rate, streak}) => {
              const cat = CATEGORY_MAP[habit.category];
              return (
                <div
                  key={habit.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
                >
                  <div className="flex items-center gap-3 min-w-0 sm:w-64 shrink-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cat.softBg} ${cat.text}`}
                    >
                      <CategoryIcon category={habit.category} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7] truncate">
                        {habit.title}
                      </p>
                      <p className="text-xs text-[#6E7684] dark:text-[#8E98A8] tabular-nums">
                        ต่อเนื่อง {streak.current} วัน · สูงสุด {streak.best} วัน
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 h-2.5 rounded-full bg-[#EFECE6] dark:bg-[#262B36] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-400"
                      style={{
                        width: `${rate}%`,
                        backgroundColor: isDark ? cat.hexDark : cat.hex,
                      }}
                    />
                  </div>

                  <div className="text-left sm:text-right sm:w-28 shrink-0 text-xs font-mono tabular-nums text-[#5C6472] dark:text-[#9AA3B2]">
                    <span className="font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                      {rate}%
                    </span>{' '}
                    ({hits}/{total} วัน)
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
