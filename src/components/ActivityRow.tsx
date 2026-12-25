import {useEffect, useState} from 'react';
import {AlertCircle, Bell, Check, Clock, Copy, Pencil, Trash2} from 'lucide-react';
import {Activity, ActivityStatus} from '../types';
import {CATEGORY_MAP, STATUS_MAP} from '../constants';
import {formatDuration, getDurationMinutes} from '../utils/date';
import {CategoryIcon} from './CategoryIcon';

interface ActivityRowProps {
  activity: Activity;
  isOverlapping?: boolean;
  onStatusChange: (id: string, status: ActivityStatus) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (id: string) => void;
  onDuplicateTomorrow?: (activity: Activity) => void;
  compact?: boolean;
}

export function ActivityRow({
  activity,
  isOverlapping = false,
  onStatusChange,
  onEdit,
  onDelete,
  onDuplicateTomorrow,
  compact = false,
}: ActivityRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!confirmDelete) return;
    const timer = window.setTimeout(() => setConfirmDelete(false), 3500);
    return () => window.clearTimeout(timer);
  }, [confirmDelete]);

  const cat = CATEGORY_MAP[activity.category];
  const statusInfo = STATUS_MAP[activity.status];
  const duration = getDurationMinutes(activity.startTime, activity.endTime);
  const isDone = activity.status === 'done';
  const isOvernight = activity.endTime < activity.startTime;

  const cycleStatus = () => {
    const next: ActivityStatus =
      activity.status === 'pending'
        ? 'in_progress'
        : activity.status === 'in_progress'
          ? 'done'
          : 'pending';
    onStatusChange(activity.id, next);
  };

  const toggleDone = () => {
    onStatusChange(activity.id, isDone ? 'pending' : 'done');
  };

  return (
    <div
      className={`group flex items-start gap-3 sm:gap-4 ${
        compact ? 'py-3' : 'py-3.5 sm:py-4'
      } transition-opacity ${isDone ? 'opacity-75' : 'opacity-100'}`}
    >
      {/* Check toggle button with generous touch hitbox */}
      <button
        type="button"
        onClick={toggleDone}
        aria-label={isDone ? 'ทำเครื่องหมายว่ายังไม่เสร็จ' : 'ทำเครื่องหมายว่าเสร็จแล้ว'}
        className="mt-0.5 min-w-[40px] min-h-[40px] -ml-1.5 flex items-center justify-center rounded-xl hover:bg-[#F3F1EC] dark:hover:bg-[#232833] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] shrink-0"
      >
        <span
          className={`w-5 h-5 rounded-md flex items-center justify-center transition-all duration-150 ${
            isDone
              ? 'bg-[#5BAE88] text-white border border-[#5BAE88]'
              : activity.status === 'in_progress'
                ? 'bg-[#EAF3FC] dark:bg-[#1E2E3F] border-2 border-[#6374C7]'
                : 'border border-[#C9C4B8] dark:border-[#3D4555] bg-transparent'
          }`}
        >
          {isDone && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
          {!isDone && activity.status === 'in_progress' && (
            <span className="w-2 h-2 rounded-xs bg-[#6374C7]" />
          )}
        </span>
      </button>

      {/* Category icon tile */}
      <div
        className={`mt-1 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cat.softBg} ${cat.text}`}
        aria-hidden="true"
      >
        <CategoryIcon category={activity.category} className="w-[18px] h-[18px]" />
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onEdit(activity)}
              className="text-left block w-full focus-visible:outline-none focus-visible:underline"
            >
              <p
                className={`text-[15px] font-semibold leading-snug break-words ${
                  isDone
                    ? 'line-through text-[#6E7684] dark:text-[#7E8798]'
                    : 'text-[#1F242D] dark:text-[#F1F3F7]'
                }`}
              >
                {activity.title}
              </p>
            </button>

            {/* Unboxed metadata row with typographic separators */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C6472] dark:text-[#9AA3B2]">
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#3E4654] dark:text-[#C5CBD6]">
                <Clock className="w-3 h-3 shrink-0" />
                {activity.startTime}–{activity.endTime}
                {isOvernight ? ' (+1 วัน)' : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{cat.label}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDuration(duration)}</span>
              {activity.reminderMinutes !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Bell className="w-3 h-3 shrink-0" />
                    {activity.reminderMinutes === 0
                      ? 'เตือนเมื่อเริ่ม'
                      : `เตือนก่อน ${activity.reminderMinutes} นาที`}
                  </span>
                </>
              )}
              {isOverlapping && !isDone && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#F5B971] font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    เวลาซ้อนทับกัน
                  </span>
                </>
              )}
            </div>

            {!compact && activity.notes && (
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C6472] dark:text-[#9AA3B2] line-clamp-2">
                {activity.notes}
              </p>
            )}
          </div>

          {/* Right interactive controls */}
          <div className="flex items-center gap-1 shrink-0 pt-0.5">
            <button
              type="button"
              onClick={cycleStatus}
              title="กดเพื่อเปลี่ยนสถานะ"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${statusInfo.softBg} ${statusInfo.text}`}
            >
              {statusInfo.label}
            </button>

            {onDuplicateTomorrow && (
              <button
                type="button"
                onClick={() => onDuplicateTomorrow(activity)}
                aria-label="คัดลอกไปวันพรุ่งนี้"
                title="คัดลอกไปวันพรุ่งนี้"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6E7684] dark:text-[#8A94A6] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] hover:text-[#1F242D] dark:hover:text-[#F1F3F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7]"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onEdit(activity)}
              aria-label="แก้ไขกิจกรรม"
              title="แก้ไขกิจกรรม"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6E7684] dark:text-[#8A94A6] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] hover:text-[#1F242D] dark:hover:text-[#F1F3F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7]"
            >
              <Pencil className="w-4 h-4" />
            </button>

            {confirmDelete ? (
              <button
                type="button"
                onClick={() => onDelete(activity.id)}
                className="px-2.5 h-9 rounded-lg text-xs font-medium bg-[#FEECEC] dark:bg-[#3B1F24] text-[#B42318] dark:text-[#FDA29B] hover:bg-[#FAD6D6] dark:hover:bg-[#4B262C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                ยืนยันลบ
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="ลบกิจกรรม"
                title="ลบกิจกรรม"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6E7684] dark:text-[#8A94A6] hover:bg-[#FEECEC] dark:hover:bg-[#3B1F24] hover:text-[#B42318] dark:hover:text-[#FDA29B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
