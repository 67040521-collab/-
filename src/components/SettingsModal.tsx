import {ChangeEvent, useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  Bell,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {Activity, AppSettings, Habit} from '../types';
import {parseAndValidateBackup} from '../utils/storage';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  notificationPermission: NotificationPermission | 'unsupported';
  activityCount: number;
  habitCount: number;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRequestNotifications: () => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (data: {
    activities: Activity[];
    habits: Habit[];
    settings: Partial<AppSettings>;
  }) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
}

export function SettingsModal({
  open,
  settings,
  notificationPermission,
  activityCount,
  habitCount,
  onClose,
  onUpdateSettings,
  onRequestNotifications,
  onExportBackup,
  onImportBackup,
  onResetSampleData,
  onClearAllData,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const [nameDraft, setNameDraft] = useState(settings.displayName);

  useEffect(() => {
    if (!open) return;
    setNameDraft(settings.displayName);
    setImportError(null);
    setImportSuccess(null);
    setConfirmAction(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, settings.displayName, onClose]);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateBackup(text);
      if (result.ok) {
        onImportBackup({
          activities: result.data.activities,
          habits: result.data.habits,
          settings: result.data.settings,
        });
        setImportSuccess(
          `นำเข้าสำเร็จ: ${result.data.activities.length} กิจกรรม และ ${result.data.habits.length} นิสัย`,
        );
      } else {
        setImportError(result.error);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.onerror = () => {
      setImportError('ไม่สามารถอ่านไฟล์ได้ กรุณาลองเลือกไฟล์ใหม่อีกครั้ง');
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  const notifLabel =
    notificationPermission === 'granted'
      ? 'อนุญาตการแจ้งเตือนแล้ว'
      : notificationPermission === 'denied'
        ? 'ถูกบล็อกในเบราว์เซอร์ (จะแสดงเตือนภายในแอปแทน)'
        : notificationPermission === 'unsupported'
          ? 'เบราว์เซอร์ไม่รองรับ (จะแสดงเตือนภายในแอปแทน)'
          : 'ยังไม่ได้เปิดการแจ้งเตือน';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111318]/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmAction(null);
          onClose();
        }
      }}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-[#1A1E26] border border-[#EAE7E0] dark:border-[#292F3B] rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col animate-sheet-in sm:animate-modal-in overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-[#D9D4C9] dark:bg-[#3A4252] mx-auto mt-3 shrink-0" />

        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE7E0] dark:border-[#262B36] shrink-0">
          <h2
            id="settings-modal-title"
            className="text-lg font-semibold text-[#1F242D] dark:text-[#F1F3F7]"
          >
            ตั้งค่าและสำรองข้อมูล
          </h2>
          <button
            type="button"
            onClick={() => {
              setConfirmAction(null);
              onClose();
            }}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F3F1EC] dark:hover:bg-[#232833]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 pb-safe">
          {/* Display Name */}
          <section>
            <label
              htmlFor="settings-name"
              className="block text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7] mb-2"
            >
              ชื่อสำหรับทักทาย
            </label>
            <div className="flex gap-2">
              <input
                id="settings-name"
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="เช่น มิน, นัท, เพื่อนนักวางแผน"
                className="flex-1 h-11 px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#E2DED5] dark:border-[#2F3645] text-sm text-[#1F242D] dark:text-[#F1F3F7] focus:outline-none focus:ring-2 focus:ring-[#6374C7]"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = nameDraft.trim() || 'เพื่อนนักวางแผน';
                  setNameDraft(trimmed);
                  onUpdateSettings({displayName: trimmed});
                }}
                className="min-h-[44px] px-4 rounded-xl bg-[#6374C7] hover:bg-[#5262B5] text-white text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                บันทึก
              </button>
            </div>
          </section>

          {/* Theme */}
          <section className="pt-4 border-t border-[#EFECE6] dark:border-[#262B36]">
            <p className="text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7] mb-2">
              ธีมหน้าจอ
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdateSettings({theme: 'light'})}
                className={`min-h-[44px] px-4 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-[#EDEFF9] text-[#3F4887] ring-2 ring-[#6374C7]/50'
                    : 'bg-[#FAF9F6] dark:bg-[#13161C] border border-[#EAE7E0] dark:border-[#272C36] text-[#5C6472] dark:text-[#9AA3B2]'
                }`}
              >
                <Sun className="w-4 h-4" />
                โหมดสว่าง
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({theme: 'dark'})}
                className={`min-h-[44px] px-4 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-[#282F47] text-[#C8D0FA] ring-2 ring-[#7D8DE0]/50'
                    : 'bg-[#FAF9F6] dark:bg-[#13161C] border border-[#EAE7E0] dark:border-[#272C36] text-[#5C6472] dark:text-[#9AA3B2]'
                }`}
              >
                <Moon className="w-4 h-4" />
                โหมดมืด
              </button>
            </div>
          </section>

          {/* Notifications */}
          <section className="pt-4 border-t border-[#EFECE6] dark:border-[#262B36]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                  การแจ้งเตือนกิจกรรม
                </p>
                <p className="mt-0.5 text-xs text-[#5C6472] dark:text-[#9AA3B2]">
                  {notifLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onRequestNotifications()}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#EAF3FC] dark:bg-[#1E2E3F] text-[#285E94] dark:text-[#A4CEFA] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 hover:opacity-90"
              >
                <Bell className="w-3.5 h-3.5" />
                {notificationPermission === 'granted' ? 'ทดสอบแจ้งเตือน' : 'เปิดแจ้งเตือน'}
              </button>
            </div>
          </section>

          {/* Export / Import */}
          <section className="pt-4 border-t border-[#EFECE6] dark:border-[#262B36] space-y-3">
            <div>
              <p className="text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                สำรองและกู้คืนข้อมูล
              </p>
              <p className="mt-0.5 text-xs text-[#5C6472] dark:text-[#9AA3B2] tabular-nums">
                ข้อมูลถูกเก็บไว้ในเบราว์เซอร์ของคุณ ({activityCount} กิจกรรม · {habitCount} นิสัย)
              </p>
            </div>

            {importError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FEECEC] dark:bg-[#3B1F24] text-[#B42318] dark:text-[#FDA29B] text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{importError}</span>
              </div>
            )}
            {importSuccess && (
              <div className="p-3 rounded-xl bg-[#E8F6F0] dark:bg-[#1C332B] text-[#246A4D] dark:text-[#9BE0C0] text-xs font-medium">
                {importSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[44px] px-4 rounded-xl bg-[#F3F1EC] dark:bg-[#232833] text-[#1F242D] dark:text-[#F1F3F7] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#E7E3DA] dark:hover:bg-[#2C3340] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export ไฟล์ JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 rounded-xl bg-[#F3F1EC] dark:bg-[#232833] text-[#1F242D] dark:text-[#F1F3F7] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#E7E3DA] dark:hover:bg-[#2C3340] transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Import ไฟล์ JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </section>

          {/* Reset / Clear */}
          <section className="pt-4 border-t border-[#EFECE6] dark:border-[#262B36] space-y-3">
            <p className="text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
              จัดการข้อมูลเริ่มต้น
            </p>
            <div className="flex flex-wrap gap-2">
              {confirmAction === 'reset' ? (
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmAction(null);
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[#6374C7] text-white text-xs font-semibold cursor-pointer"
                >
                  ยืนยันโหลดข้อมูลตัวอย่างใหม่
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#13161C] border border-[#EAE7E0] dark:border-[#272C36] text-xs font-medium text-[#5C6472] dark:text-[#B0B8C7] inline-flex items-center gap-1.5 hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  โหลดข้อมูลตัวอย่าง
                </button>
              )}

              {confirmAction === 'clear' ? (
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmAction(null);
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                >
                  ยืนยันลบข้อมูลทั้งหมด
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmAction('clear')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#FEECEC] dark:bg-[#3B1F24] text-xs font-medium text-[#B42318] dark:text-[#FDA29B] inline-flex items-center gap-1.5 hover:bg-[#FAD8D8] dark:hover:bg-[#49252B] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  ล้างข้อมูลทั้งหมด
                </button>
              )}

              {confirmAction && (
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#6E7684] hover:bg-[#F3F1EC] dark:hover:bg-[#232833] cursor-pointer"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
