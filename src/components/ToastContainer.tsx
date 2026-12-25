import {AlertCircle, Bell, CheckCircle2, Info, X} from 'lucide-react';
import {ToastMessage} from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({toasts, onDismiss}: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:w-[360px] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#246A4D] dark:text-[#84D5AF] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <Bell className="w-5 h-5 text-[#B45309] dark:text-[#F5B971] shrink-0" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="w-5 h-5 text-[#B42318] dark:text-[#FDA29B] shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-[#3F4887] dark:text-[#A4B0F5] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-toast-in flex items-start gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#1E232D] border border-[#E5E2D9] dark:border-[#2E3545] shadow-lg shadow-[#1F242D]/8 dark:shadow-black/30"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#1F242D] dark:text-[#F1F3F7]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-[#5C6472] dark:text-[#A5AEBE] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="ปิดข้อความ"
              className="w-7 h-7 -mr-1 -mt-1 rounded-lg flex items-center justify-center text-[#8A92A0] hover:bg-[#F3F1EC] dark:hover:bg-[#2A3140] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
