import {FormEvent, useEffect, useState} from 'react';
import {AlertCircle, Trash2, X} from 'lucide-react';
import {Activity, ActivityStatus, CategoryId} from '../types';
import {CATEGORIES, REMINDER_OPTIONS, STATUS_OPTIONS} from '../constants';
import {formatDuration, getDurationMinutes, getTodayKey} from '../utils/date';
import {CategoryIcon} from './CategoryIcon';

interface ActivityModalProps {
  open: boolean;
  initialActivity: Activity | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    category: CategoryId;
    date: string;
    startTime: string;
    endTime: string;
    notes: string;
    reminderMinutes: number | null;
    status: ActivityStatus;
  }) => void;
  onDelete?: (id: string) => void;
}

export function ActivityModal({
  open,
  initialActivity,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}: ActivityModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('study');
  const [date, setDate] = useState(defaultDate || getTodayKey());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [reminderMinutes, setReminderMinutes] = useState<number | null>(15);
  const [status, setStatus] = useState<ActivityStatus>('pending');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialActivity) {
      setTitle(initialActivity.title);
      setCategory(initialActivity.category);
      setDate(initialActivity.date);
      setStartTime(initialActivity.startTime);
      setEndTime(initialActivity.endTime);
      setNotes(initialActivity.notes);
      setReminderMinutes(initialActivity.reminderMinutes);
      setStatus(initialActivity.status);
    } else {
      setTitle('');
      setCategory('study');
      setDate(defaultDate || getTodayKey());
      setStartTime('09:00');
      setEndTime('10:00');
      setNotes('');
      setReminderMinutes(15);
      setStatus('pending');
    }
    setError(null);
    setConfirmDelete(false);
  }, [open, initialActivity, defaultDate]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const duration = getDurationMinutes(startTime, endTime);
  const isOvernight = endTime < startTime;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('กรุณากรอกชื่อกิจกรรม');
      return;
    }
    if (trimmed.length > 100) {
      setError('ชื่อกิจกรรมควรยาวไม่เกิน 100 ตัวอักษร');
      return;
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('กรุณาเลือกวันที่ให้ถูกต้อง');
      return;
    }
    if (!startTime || !endTime) {
      setError('กรุณาระบุเวลาเริ่มต้นและเวลาสิ้นสุด');
      return;
    }
    if (startTime === endTime) {
      setError('เวลาเริ่มต้นและเวลาสิ้นสุดต้องไม่ตรงกัน');
      return;
    }
    if (isOvernight && category !== 'sleep' && category !== 'rest' && category !== 'work') {
      setError('เวลาสิ้นสุดอยู่ก่อนเวลาเริ่ม กรุณาตรวจสอบอีกครั้ง (ใช้ได้สำหรับกิจกรรมข้ามคืน เช่น นอนหลับ)');
      return;
    }

    setError(null);
    onSave({
      id: initialActivity?.id,
      title: trimmed,
      category,
      date,
      startTime,
      endTime,
      notes: notes.trim(),
      reminderMinutes,
      status,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111318]/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#292F3B] rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col animate-sheet-in sm:animate-modal-in overflow-hidden">
        {/* Mobile drag handle */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-[#D9D4C9] dark:bg-[#3A4252] mx-auto mt-3 shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE7E0] dark:border-[#262B36] shrink-0">
          <h2
            id="activity-modal-title"
            className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]"
          >
            {initialActivity ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-10 h-10 -mr-2 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FEECEC] dark:bg-[#3B1F24] text-[#B42318] dark:text-[#FDA29B] text-sm"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="act-title"
              className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
            >
              ชื่อกิจกรรม <span className="text-[#C2410C] dark:text-[#F59E7B]">*</span>
            </label>
            <input
              id="act-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="เช่น อ่านหนังสือเตรียมสอบ, ทานข้าวเช้า, วิ่งตอนเย็น"
              className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-[15px] text-[#1F242D] dark:text-[#F1F3F7] placeholder:text-[#8E95A2] focus:outline-none focus:ring-2 focus:ring-[#6374C7] focus:border-transparent"
              autoFocus
            />
          </div>

          {/* Category selector */}
          <div>
            <span className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-2">
              ประเภทกิจกรรม
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl flex items-center gap-2 text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${
                      selected
                        ? `${cat.softBg} ${cat.text} ring-2 ${cat.ring}`
                        : 'bg-[#FAF9F6] dark:bg-[#13161C] text-[#5C6472] dark:text-[#9AA3B2] border border-[#EAE7E0] dark:border-[#262B36] hover:bg-[#F3F1EC] dark:hover:bg-[#1F242E]'
                    }`}
                  >
                    <CategoryIcon category={cat.id} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date and Times */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="act-date"
                className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
              >
                วันที่
              </label>
              <input
                id="act-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm font-mono tabular-nums text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
              />
            </div>

            <div>
              <label
                htmlFor="act-start"
                className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
              >
                เริ่มเวลา
              </label>
              <input
                id="act-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm font-mono tabular-nums text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
              />
            </div>

            <div>
              <label
                htmlFor="act-end"
                className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
              >
                สิ้นสุดเวลา
              </label>
              <input
                id="act-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm font-mono tabular-nums text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
              />
            </div>
          </div>
          {duration > 0 && (
            <p className="-mt-3 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
              ระยะเวลารวม {formatDuration(duration)}
              {isOvernight ? ' (ข้ามวันไปสิ้นสุดวันถัดไป)' : ''}
            </p>
          )}

          {/* Status & Reminder */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5">
                สถานะกิจกรรม
              </span>
              <div className="flex gap-1 p-1 rounded-xl bg-[#F3F1EC] dark:bg-[#13161C]">
                {STATUS_OPTIONS.map((opt) => {
                  const active = status === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStatus(opt.id)}
                      className={`flex-1 min-h-[38px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${
                        active
                          ? 'bg-white dark:bg-[#232833] text-[#1F242D] dark:text-[#F1F3F7] shadow-xs'
                          : 'text-[#5C6472] dark:text-[#9AA3B2] hover:text-[#1F242D] dark:hover:text-[#F1F3F7]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="act-reminder"
                className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
              >
                การแจ้งเตือน
              </label>
              <select
                id="act-reminder"
                value={reminderMinutes === null ? 'none' : String(reminderMinutes)}
                onChange={(e) =>
                  setReminderMinutes(e.target.value === 'none' ? null : Number(e.target.value))
                }
                className="w-full h-11 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
              >
                {REMINDER_OPTIONS.map((opt) => (
                  <option
                    key={opt.value === null ? 'none' : opt.value}
                    value={opt.value === null ? 'none' : String(opt.value)}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="act-notes"
              className="block text-sm font-medium text-[#1F242D] dark:text-[#E5E9F0] mb-1.5"
            >
              รายละเอียดเพิ่มเติม
            </label>
            <textarea
              id="act-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="สถานที่ สิ่งที่ต้องเตรียม หรือโน้ตสั้น ๆ"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm text-[#1F242D] dark:text-[#F1F3F7] placeholder:text-[#8E95A2] focus:outline-none focus:ring-2 focus:ring-[#6374C7] resize-none"
            />
          </div>

          {/* Actions footer inside form */}
          <div className="pt-2 pb-safe flex items-center justify-between gap-3 border-t border-[#EAE7E0] dark:border-[#262B36]">
            {initialActivity && onDelete ? (
              confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(initialActivity.id);
                    onClose();
                  }}
                  className="min-h-[44px] px-4 rounded-xl text-sm font-medium bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  ยืนยันลบ
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[44px] px-3 rounded-xl inline-flex items-center gap-1.5 text-sm font-medium text-[#B42318] dark:text-[#FDA29B] hover:bg-[#FEECEC] dark:hover:bg-[#3B1F24] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  ลบ
                </button>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#5C6472] dark:text-[#B0B8C7] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-xl text-sm font-semibold bg-[#6374C7] text-white hover:bg-[#5262B5] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6374C7]"
              >
                {initialActivity ? 'บันทึกการแก้ไข' : 'เพิ่มกิจกรรม'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
