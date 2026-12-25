import {FormEvent, useState} from 'react';
import {AlertCircle, Check, Flame, Pencil, Plus, Trash2, Trophy, X} from 'lucide-react';
import {CategoryId, Habit} from '../types';
import {CATEGORIES, CATEGORY_MAP} from '../constants';
import {
  THAI_DAYS_SHORT,
  computeStreak,
  getLastNDates,
  getTodayKey,
  parseDateKey,
} from '../utils/date';
import {CategoryIcon} from '../components/CategoryIcon';

interface HabitsViewProps {
  habits: Habit[];
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onSaveHabit: (payload: {
    id?: string;
    title: string;
    category: CategoryId;
    targetNote: string;
  }) => void;
  onDeleteHabit: (id: string) => void;
}

export function HabitsView({
  habits,
  onToggleHabit,
  onSaveHabit,
  onDeleteHabit,
}: HabitsViewProps) {
  const todayKey = getTodayKey();
  const last7 = getLastNDates(7, todayKey);
  const last30 = getLastNDates(30, todayKey);

  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('study');
  const [targetNote, setTargetNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingHabit(null);
    setTitle('');
    setCategory('study');
    setTargetNote('');
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setTitle(habit.title);
    setCategory(habit.category);
    setTargetNote(habit.targetNote);
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('กรุณากรอกชื่อนิสัยที่ต้องการสร้าง');
      return;
    }
    onSaveHabit({
      id: editingHabit?.id,
      title: trimmed,
      category,
      targetNote: targetNote.trim(),
    });
    setFormOpen(false);
  };

  const doneTodayCount = habits.filter((h) => h.completedDates.includes(todayKey)).length;
  const todayPct = habits.length > 0 ? Math.round((doneTodayCount / habits.length) * 100) : 0;
  const bestOverallStreak = habits.reduce(
    (max, h) => Math.max(max, computeStreak(h.completedDates, todayKey).best),
    0,
  );
  const weeklyCompletions = habits.reduce(
    (sum, h) => sum + last7.filter((dk) => h.completedDates.includes(dk)).length,
    0,
  );
  const weeklyTarget = habits.length * 7;
  const weeklyRate = weeklyTarget > 0 ? Math.round((weeklyCompletions / weeklyTarget) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7]">
            ติดตามนิสัยประจำวัน
          </h1>
          <p className="mt-1 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
            สร้างวินัยทีละนิดด้วยกิจกรรมเล็ก ๆ ที่ทำต่อเนื่องได้ทุกวัน
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มนิสัยใหม่</span>
        </button>
      </div>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">สำเร็จวันนี้</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
            {doneTodayCount}
            <span className="text-sm font-normal text-[#6E7684] dark:text-[#8E98A8]">
              /{habits.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-[#246A4D] dark:text-[#84D5AF] tabular-nums">
            {todayPct}% ของวันนี้
          </p>
        </div>

        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">ความสม่ำเสมอ 7 วัน</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1F242D] dark:text-[#F1F3F7]">
            {weeklyRate}%
          </p>
          <p className="mt-1 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
            {weeklyCompletions}/{weeklyTarget} ครั้ง
          </p>
        </div>

        <div className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#6E7684] dark:text-[#8E98A8]">สถิติต่อเนื่องสูงสุด</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#9A5328] dark:text-[#F6C4A2] inline-flex items-center gap-1">
            {bestOverallStreak}
            <span className="text-sm font-normal text-[#6E7684] dark:text-[#8E98A8]">วัน</span>
          </p>
          <p className="mt-1 text-xs text-[#5C6472] dark:text-[#9AA3B2] inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            ยอดเยี่ยม
          </p>
        </div>
      </div>

      {/* All done encouragement banner */}
      {habits.length > 0 && doneTodayCount === habits.length && (
        <div className="rounded-2xl bg-[#E8F6F0] dark:bg-[#1C332B] px-5 py-4 text-[#1E5840] dark:text-[#A6E5C7]">
          <p className="text-sm font-semibold">
            ยอดเยี่ยมที่สุด! คุณทำนิสัยประจำวันครบทั้งหมดแล้ววันนี้
          </p>
          <p className="mt-0.5 text-xs text-[#316B53] dark:text-[#89CAAE]">
            ความสม่ำเสมอแบบนี้จะค่อย ๆ สร้างตัวตนที่ดีขึ้นในทุก ๆ วัน
          </p>
        </div>
      )}

      {/* Habits list with 7-day interactive grid */}
      <section className="bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#272C36] rounded-3xl p-5 sm:p-6">
        {habits.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-base font-medium text-[#1F242D] dark:text-[#F1F3F7]">
              ยังไม่มีนิสัยที่ติดตาม
            </p>
            <p className="mt-1 text-sm text-[#5C6472] dark:text-[#9AA3B2]">
              เช่น ดื่มน้ำ 8 แก้ว อ่านหนังสือ 20 นาที ออกกำลังกาย หรือเข้านอนตรงเวลา
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              สร้างนิสัยแรก
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F0EDE6] dark:divide-[#242933]">
            {/* Header row on desktop */}
            <div className="hidden md:grid md:grid-cols-[1fr_auto_auto] gap-6 pb-3 text-xs font-medium text-[#6E7684] dark:text-[#8E98A8]">
              <span>นิสัยและเป้าหมาย</span>
              <div className="grid grid-cols-7 gap-2 w-[266px] text-center">
                {last7.map((dk) => {
                  const d = parseDateKey(dk);
                  return (
                    <span
                      key={dk}
                      className={
                        dk === todayKey ? 'text-[#5262B5] dark:text-[#A4B0F5] font-semibold' : ''
                      }
                    >
                      {THAI_DAYS_SHORT[d.getDay()]}
                    </span>
                  );
                })}
              </div>
              <span className="w-24 text-right">จัดการ</span>
            </div>

            {habits.map((habit) => {
              const cat = CATEGORY_MAP[habit.category];
              const streak = computeStreak(habit.completedDates, todayKey);
              const done30 = last30.filter((dk) => habit.completedDates.includes(dk)).length;
              const rate30 = Math.round((done30 / 30) * 100);
              const doneToday = habit.completedDates.includes(todayKey);

              return (
                <div
                  key={habit.id}
                  className="py-4 flex flex-col md:grid md:grid-cols-[1fr_auto_auto] md:items-center gap-4 md:gap-6"
                >
                  {/* Habit info */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cat.softBg} ${cat.text}`}
                    >
                      <CategoryIcon category={habit.category} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold text-[#1F242D] dark:text-[#F1F3F7] break-words">
                        {habit.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C6472] dark:text-[#9AA3B2]">
                        {habit.targetNote && <span>{habit.targetNote}</span>}
                        {habit.targetNote && <span aria-hidden="true">·</span>}
                        <span className="inline-flex items-center gap-1 tabular-nums text-[#9A5328] dark:text-[#F6C4A2] font-medium">
                          <Flame className="w-3.5 h-3.5" />
                          ต่อเนื่อง {streak.current} วัน
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">สูงสุด {streak.best} วัน</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">30 วัน {rate30}%</span>
                      </div>
                    </div>
                  </div>

                  {/* 7-day check boxes */}
                  <div className="grid grid-cols-7 gap-2 md:w-[266px]">
                    {last7.map((dk) => {
                      const d = parseDateKey(dk);
                      const checked = habit.completedDates.includes(dk);
                      const isToday = dk === todayKey;
                      return (
                        <button
                          key={dk}
                          type="button"
                          onClick={() => onToggleHabit(habit.id, dk)}
                          aria-label={`${habit.title} วันที่ ${d.getDate()} ${checked ? 'ทำแล้ว' : 'ยังไม่ทำ'}`}
                          className={`min-h-[42px] md:min-h-[34px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${
                            checked
                              ? 'bg-[#67B892] text-white'
                              : isToday
                                ? 'bg-[#EDEFF9] dark:bg-[#242A42] text-[#46529A] dark:text-[#BAC2EF] border border-dashed border-[#6374C7]'
                                : 'bg-[#F5F3EE] dark:bg-[#222732] text-[#8A92A0] hover:bg-[#EAE6DC] dark:hover:bg-[#2C3340]'
                          }`}
                        >
                          <span className="md:hidden text-[10px] font-medium leading-none">
                            {THAI_DAYS_SHORT[d.getDay()]}
                          </span>
                          {checked ? (
                            <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                          ) : (
                            <span className="text-[11px] font-mono tabular-nums leading-none">
                              {d.getDate()}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between md:justify-end gap-1.5 md:w-24">
                    <button
                      type="button"
                      onClick={() => onToggleHabit(habit.id, todayKey)}
                      className={`md:hidden px-3 min-h-[38px] rounded-xl text-xs font-medium cursor-pointer ${
                        doneToday
                          ? 'bg-[#E8F6F0] dark:bg-[#1C332B] text-[#246A4D] dark:text-[#9BE0C0]'
                          : 'bg-[#6374C7] text-white'
                      }`}
                    >
                      {doneToday ? 'วันนี้ทำแล้ว' : 'เช็กทำวันนี้'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(habit)}
                        aria-label="แก้ไขนิสัย"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6E7684] dark:text-[#8A94A6] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {confirmDeleteId === habit.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteHabit(habit.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 h-9 rounded-lg text-xs font-medium bg-[#FEECEC] dark:bg-[#3B1F24] text-[#B42318] dark:text-[#FDA29B] cursor-pointer whitespace-nowrap"
                        >
                          ยืนยันลบ
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(habit.id)}
                          aria-label="ลบนิสัย"
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6E7684] dark:text-[#8A94A6] hover:bg-[#FEECEC] dark:hover:bg-[#3B1F24] hover:text-[#B42318] dark:hover:text-[#FDA29B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Habit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111318]/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFormOpen(false);
          }}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#292F3B] rounded-t-3xl sm:rounded-3xl animate-sheet-in sm:animate-modal-in overflow-hidden">
            <div className="sm:hidden w-10 h-1.5 rounded-full bg-[#D9D4C9] dark:bg-[#3A4252] mx-auto mt-3" />
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE7E0] dark:border-[#262B36]">
              <h2 className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                {editingHabit ? 'แก้ไขนิสัย' : 'เพิ่มนิสัยใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6472] hover:bg-[#F3F1EC] dark:hover:bg-[#232833]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEECEC] dark:bg-[#3B1F24] text-[#B42318] dark:text-[#FDA29B] text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="habit-title"
                  className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
                >
                  ชื่อนิสัย
                </label>
                <input
                  id="habit-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="เช่น ดื่มน้ำ 8 แก้ว, อ่านหนังสือ, นั่งสมาธิ"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
                  autoFocus
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-2">
                  หมวดหมู่ที่เกี่ยวข้อง
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`min-h-[40px] px-2 rounded-xl flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-all ${
                        category === cat.id
                          ? `${cat.softBg} ${cat.text} ring-2 ${cat.ring}`
                          : 'bg-[#FAF9F6] dark:bg-[#13161C] border border-[#EAE7E0] dark:border-[#262B36] text-[#5C6472] dark:text-[#9AA3B2]'
                      }`}
                    >
                      <CategoryIcon category={cat.id} className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{cat.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="habit-note"
                  className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
                >
                  เป้าหมายสั้น ๆ (ไม่บังคับ)
                </label>
                <input
                  id="habit-note"
                  type="text"
                  value={targetNote}
                  onChange={(e) => setTargetNote(e.target.value)}
                  placeholder="เช่น อย่างน้อย 20 นาทีก่อนนอน"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
                />
              </div>

              <div className="pt-2 pb-safe flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#5C6472] dark:text-[#B0B8C7] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-[#6374C7] hover:bg-[#5262B5] text-white cursor-pointer"
                >
                  {editingHabit ? 'บันทึกการแก้ไข' : 'เพิ่มนิสัย'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
