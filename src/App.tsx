import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  Home,
  Moon,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import {
  Activity,
  ActivityStatus,
  AppSettings,
  CategoryId,
  Habit,
  NavTab,
  ToastMessage,
} from './types';
import {ENCOURAGEMENT_MESSAGES} from './constants';
import {
  addDays,
  getTodayKey,
  timeToMinutes,
} from './utils/date';
import {
  createSeedData,
  exportBackupJson,
  generateId,
  getNotifiedKeys,
  loadInitialData,
  markNotifiedKey,
  saveActivities,
  saveHabits,
  saveSettings,
} from './utils/storage';
import {DashboardView} from './views/DashboardView';
import {ScheduleView} from './views/ScheduleView';
import {HabitsView} from './views/HabitsView';
import {CalendarView} from './views/CalendarView';
import {StatsView} from './views/StatsView';
import {ActivityModal} from './components/ActivityModal';
import {SettingsModal} from './components/SettingsModal';
import {ToastContainer} from './components/ToastContainer';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  mobileLabel: string;
  icon: typeof Home;
}> = [
  {id: 'dashboard', label: 'ภาพรวม', mobileLabel: 'ภาพรวม', icon: Home},
  {id: 'schedule', label: 'ตารางเวลา', mobileLabel: 'ตาราง', icon: Clock},
  {id: 'habits', label: 'นิสัยประจำวัน', mobileLabel: 'นิสัย', icon: CheckCircle2},
  {id: 'calendar', label: 'ปฏิทิน', mobileLabel: 'ปฏิทิน', icon: CalendarDays},
  {id: 'stats', label: 'สถิติชีวิต', mobileLabel: 'สถิติ', icon: BarChart3},
];

function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export default function App() {
  const initialRef = useRef<ReturnType<typeof loadInitialData> | null>(null);
  if (!initialRef.current) {
    initialRef.current = loadInitialData();
  }

  const [activities, setActivities] = useState<Activity[]>(initialRef.current.activities);
  const [habits, setHabits] = useState<Habit[]>(initialRef.current.habits);
  const [settings, setSettings] = useState<AppSettings>(initialRef.current.settings);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey());
  const [now, setNow] = useState<Date>(() => new Date());

  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(getTodayKey());

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notifPermission, setNotifPermission] = useState<
    NotificationPermission | 'unsupported'
  >(getBrowserNotificationPermission);

  const todayKey = useMemo(() => {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [now]);

  // Apply Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    saveActivities(activities);
  }, [activities]);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Live clock tick (1 second)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'info') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), {id, title, description, tone}]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Reminder checker (runs every 15 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const current = new Date();
      const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
      const currentMinutes = current.getHours() * 60 + current.getMinutes();
      const alreadyNotified = new Set(getNotifiedKeys());

      for (const act of activities) {
        if (act.date !== dateStr) continue;
        if (act.status === 'done') continue;
        if (act.reminderMinutes === null) continue;

        const startMin = timeToMinutes(act.startTime);
        const notifyMin = startMin - act.reminderMinutes;
        const diff = currentMinutes - notifyMin;

        if (diff >= 0 && diff <= 2) {
          const key = `${act.id}_${act.date}_${act.startTime}_${act.reminderMinutes}`;
          if (alreadyNotified.has(key)) continue;
          markNotifiedKey(key);

          const body =
            act.reminderMinutes === 0
              ? `ถึงเวลา "${act.title}" (${act.startTime}–${act.endTime}) แล้ว`
              : `อีก ${act.reminderMinutes} นาทีจะถึง "${act.title}" เวลา ${act.startTime}`;

          pushToast('แจ้งเตือนกิจกรรม', body, 'warning');

          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            try {
              new Notification('วันดี (WanDee) · แจ้งเตือน', {
                body,
                tag: key,
              });
            } catch {
              // Browser restricted Notification constructor; in-app toast already shown
            }
          }
        }
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(timer);
  }, [activities, pushToast]);

  // Handlers
  const openNewActivity = useCallback(
    (dateKey?: string) => {
      setEditingActivity(null);
      setModalDefaultDate(dateKey || selectedDate);
      setModalOpen(true);
    },
    [selectedDate],
  );

  const openEditActivity = useCallback((activity: Activity) => {
    setEditingActivity(activity);
    setModalDefaultDate(activity.date);
    setModalOpen(true);
  }, []);

  const handleSaveActivity = useCallback(
    (payload: {
      id?: string;
      title: string;
      category: CategoryId;
      date: string;
      startTime: string;
      endTime: string;
      notes: string;
      reminderMinutes: number | null;
      status: ActivityStatus;
    }) => {
      const stamp = new Date().toISOString();
      if (payload.id) {
        setActivities((prev) =>
          prev.map((a) =>
            a.id === payload.id
              ? {...a, ...payload, updatedAt: stamp}
              : a,
          ),
        );
        pushToast('บันทึกการแก้ไขแล้ว', payload.title, 'success');
      } else {
        const created: Activity = {
          id: generateId('act'),
          title: payload.title,
          category: payload.category,
          date: payload.date,
          startTime: payload.startTime,
          endTime: payload.endTime,
          notes: payload.notes,
          reminderMinutes: payload.reminderMinutes,
          status: payload.status,
          createdAt: stamp,
          updatedAt: stamp,
        };
        setActivities((prev) => [...prev, created]);
        setSelectedDate(payload.date);
        pushToast('เพิ่มกิจกรรมใหม่เรียบร้อย', `${payload.title} (${payload.startTime}–${payload.endTime})`, 'success');
      }
    },
    [pushToast],
  );

  const handleStatusChange = useCallback(
    (id: string, status: ActivityStatus) => {
      let targetTitle = '';
      let targetDate = todayKey;
      setActivities((prev) => {
        const updated = prev.map((a) => {
          if (a.id === id) {
            targetTitle = a.title;
            targetDate = a.date;
            return {...a, status, updatedAt: new Date().toISOString()};
          }
          return a;
        });

        if (status === 'done') {
          const dayList = updated.filter((a) => a.date === targetDate);
          const allDone = dayList.length > 0 && dayList.every((a) => a.status === 'done');
          if (allDone) {
            pushToast(
              'เก่งที่สุดเลย! ครบ 100% แล้ววันนี้',
              'คุณทำทุกกิจกรรมตามแผนได้ครบถ้วน พักผ่อนให้สบายนะ',
              'success',
            );
          } else {
            const msg =
              ENCOURAGEMENT_MESSAGES[
                Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)
              ];
            pushToast(`ทำ "${targetTitle}" เสร็จแล้ว`, msg, 'success');
          }
        }
        return updated;
      });
    },
    [pushToast, todayKey],
  );

  const handleDeleteActivity = useCallback(
    (id: string) => {
      setActivities((prev) => prev.filter((a) => a.id !== id));
      pushToast('ลบกิจกรรมเรียบร้อยแล้ว', undefined, 'info');
    },
    [pushToast],
  );

  const handleDuplicateTomorrow = useCallback(
    (activity: Activity) => {
      const stamp = new Date().toISOString();
      const nextDate = addDays(activity.date, 1);
      const copy: Activity = {
        ...activity,
        id: generateId('act'),
        date: nextDate,
        status: 'pending',
        createdAt: stamp,
        updatedAt: stamp,
      };
      setActivities((prev) => [...prev, copy]);
      pushToast('คัดลอกไปวันถัดไปแล้ว', activity.title, 'success');
    },
    [pushToast],
  );

  const handleToggleHabit = useCallback(
    (habitId: string, dateKey: string) => {
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== habitId) return h;
          const exists = h.completedDates.includes(dateKey);
          const completedDates = exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey];
          if (!exists && dateKey === todayKey) {
            pushToast(`เยี่ยมมาก! เช็กนิสัย "${h.title}" แล้ว`, 'ความสม่ำเสมอคือกุญแจสำคัญ', 'success');
          }
          return {...h, completedDates};
        }),
      );
    },
    [pushToast, todayKey],
  );

  const handleSaveHabit = useCallback(
    (payload: {
      id?: string;
      title: string;
      category: CategoryId;
      targetNote: string;
    }) => {
      if (payload.id) {
        setHabits((prev) =>
          prev.map((h) =>
            h.id === payload.id
              ? {
                  ...h,
                  title: payload.title,
                  category: payload.category,
                  targetNote: payload.targetNote,
                }
              : h,
          ),
        );
        pushToast('แก้ไขนิสัยเรียบร้อย', payload.title, 'success');
      } else {
        const created: Habit = {
          id: generateId('hab'),
          title: payload.title,
          category: payload.category,
          targetNote: payload.targetNote,
          completedDates: [],
          createdAt: new Date().toISOString(),
        };
        setHabits((prev) => [...prev, created]);
        pushToast('เพิ่มนิสัยใหม่แล้ว', payload.title, 'success');
      }
    },
    [pushToast],
  );

  const handleDeleteHabit = useCallback(
    (id: string) => {
      setHabits((prev) => prev.filter((h) => h.id !== id));
      pushToast('ลบรายการนิสัยแล้ว', undefined, 'info');
    },
    [pushToast],
  );

  const handleUpdateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((prev) => ({...prev, ...patch}));
      if (patch.displayName) {
        pushToast('บันทึกชื่อเรียบร้อย', `สวัสดี ${patch.displayName}`, 'success');
      }
    },
    [pushToast],
  );

  const handleRequestNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      pushToast(
        'เบราว์เซอร์ไม่รองรับการแจ้งเตือนระบบ',
        'เราจะแสดงข้อความเตือนภายในแอปให้เมื่อถึงเวลากิจกรรม',
        'info',
      );
      return;
    }

    if (Notification.permission === 'granted') {
      try {
        new Notification('วันดี (WanDee)', {
          body: 'การแจ้งเตือนทำงานปกติแล้ว เราจะเตือนคุณก่อนถึงเวลากิจกรรม',
        });
      } catch {
        // Ignore restricted environments
      }
      pushToast('ทดสอบการแจ้งเตือนแล้ว', 'ระบบแจ้งเตือนพร้อมใช้งาน', 'success');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        setSettings((prev) => ({...prev, remindersEnabled: true}));
        pushToast('เปิดการแจ้งเตือนสำเร็จ', 'เราจะแจ้งเตือนคุณก่อนถึงเวลากิจกรรมที่ตั้งไว้', 'success');
      } else {
        pushToast(
          'ไม่ได้รับอนุญาตให้แจ้งเตือนนอกหน้าเว็บ',
          'คุณยังจะได้รับการแจ้งเตือนภายในแอปเมื่อเปิดหน้านี้อยู่',
          'info',
        );
      }
    } catch {
      pushToast('ไม่สามารถขอสิทธิ์แจ้งเตือนได้', 'จะแสดงแจ้งเตือนภายในแอปแทน', 'info');
    }
  }, [pushToast]);

  const handleExportBackup = useCallback(() => {
    try {
      const json = exportBackupJson(activities, habits, settings);
      const blob = new Blob([json], {type: 'application/json;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wandee-backup-${todayKey}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      pushToast('ส่งออกไฟล์สำรองข้อมูลแล้ว', `wandee-backup-${todayKey}.json`, 'success');
    } catch {
      pushToast('ไม่สามารถส่งออกไฟล์ได้', 'กรุณาลองใหม่อีกครั้ง', 'error');
    }
  }, [activities, habits, settings, todayKey, pushToast]);

  const handleImportBackup = useCallback(
    (data: {activities: Activity[]; habits: Habit[]; settings: Partial<AppSettings>}) => {
      setActivities(data.activities);
      setHabits(data.habits);
      if (data.settings) {
        setSettings((prev) => ({
          ...prev,
          theme: data.settings.theme === 'dark' ? 'dark' : prev.theme,
          displayName:
            typeof data.settings.displayName === 'string' && data.settings.displayName.trim()
              ? data.settings.displayName.trim()
              : prev.displayName,
        }));
      }
      pushToast('นำเข้าข้อมูลสำรองสำเร็จ', `${data.activities.length} กิจกรรม · ${data.habits.length} นิสัย`, 'success');
    },
    [pushToast],
  );

  const handleResetSampleData = useCallback(() => {
    const seed = createSeedData();
    setActivities(seed.activities);
    setHabits(seed.habits);
    setSelectedDate(getTodayKey());
    pushToast('โหลดข้อมูลตัวอย่างเรียบร้อยแล้ว', undefined, 'info');
  }, [pushToast]);

  const handleClearAllData = useCallback(() => {
    setActivities([]);
    setHabits([]);
    pushToast('ล้างข้อมูลทั้งหมดเรียบร้อยแล้ว', 'คุณสามารถเริ่มเพิ่มตารางชีวิตใหม่ได้เลย', 'info');
  }, [pushToast]);

  const toggleTheme = () => {
    setSettings((prev) => ({...prev, theme: prev.theme === 'dark' ? 'light' : 'dark'}));
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#111318] text-[#1F242D] dark:text-[#F1F3F7] transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-white dark:bg-[#161920] border-r border-[#EAE7E0] dark:border-[#242933] px-4 py-6 z-30">
        {/* Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="px-3 text-left mb-8 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] rounded-xl"
        >
          <span className="font-display text-xl font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7]">
            วันดี
          </span>
          <span className="ml-2 text-xs text-[#6E7684] dark:text-[#8E98A8]">
            WanDee
          </span>
        </button>

        {/* Primary nav */}
        <nav className="flex-1 space-y-1" aria-label="เมนูหลัก">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6374C7] ${
                  active
                    ? 'bg-[#EDEFF9] dark:bg-[#232940] text-[#3F4887] dark:text-[#C5CCF5]'
                    : 'text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F5F3EE] dark:hover:bg-[#1F242E] hover:text-[#1F242D] dark:hover:text-[#F1F3F7]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar bottom utility actions */}
        <div className="pt-4 border-t border-[#EFECE6] dark:border-[#242933] space-y-1">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F5F3EE] dark:hover:bg-[#1F242E] transition-colors cursor-pointer"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] shrink-0" />
            ) : (
              <Moon className="w-[18px] h-[18px] shrink-0" />
            )}
            <span>{settings.theme === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full min-h-[42px] px-3 rounded-xl flex items-center gap-3 text-sm text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F5F3EE] dark:hover:bg-[#1F242E] transition-colors cursor-pointer"
          >
            <Settings className="w-[18px] h-[18px] shrink-0" />
            <span>ตั้งค่าและสำรองข้อมูล</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Header (52px high) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-[#FAF9F6]/90 dark:bg-[#111318]/90 backdrop-blur-md border-b border-[#EAE7E0] dark:border-[#242933] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-[#1F242D] dark:text-[#F1F3F7] whitespace-nowrap shrink-0"
        >
          วันดี
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => void handleRequestNotifications()}
            aria-label="ตั้งค่าการแจ้งเตือน"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F0EDE6] dark:hover:bg-[#1F242E]"
          >
            <Bell className="w-[19px] h-[19px]" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={settings.theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F0EDE6] dark:hover:bg-[#1F242E]"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-[19px] h-[19px]" />
            ) : (
              <Moon className="w-[19px] h-[19px]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="ตั้งค่าและสำรองข้อมูล"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C6472] dark:text-[#9AA3B2] hover:bg-[#F0EDE6] dark:hover:bg-[#1F242E]"
          >
            <Settings className="w-[19px] h-[19px]" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              now={now}
              todayKey={todayKey}
              activities={activities}
              habits={habits}
              displayName={settings.displayName}
              onStatusChange={handleStatusChange}
              onEditActivity={openEditActivity}
              onDeleteActivity={handleDeleteActivity}
              onOpenNewActivity={openNewActivity}
              onToggleHabit={handleToggleHabit}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              activities={activities}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onStatusChange={handleStatusChange}
              onEditActivity={openEditActivity}
              onDeleteActivity={handleDeleteActivity}
              onDuplicateTomorrow={handleDuplicateTomorrow}
              onOpenNewActivity={openNewActivity}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsView
              habits={habits}
              onToggleHabit={handleToggleHabit}
              onSaveHabit={handleSaveHabit}
              onDeleteHabit={handleDeleteHabit}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              activities={activities}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onStatusChange={handleStatusChange}
              onEditActivity={openEditActivity}
              onDeleteActivity={handleDeleteActivity}
              onOpenNewActivity={openNewActivity}
            />
          )}

          {activeTab === 'stats' && (
            <StatsView
              activities={activities}
              habits={habits}
              isDark={settings.theme === 'dark'}
            />
          )}
        </div>
      </main>

      {/* Mobile Floating Quick-Add Button */}
      <button
        type="button"
        onClick={() => openNewActivity(activeTab === 'dashboard' ? todayKey : selectedDate)}
        aria-label="เพิ่มกิจกรรมใหม่"
        className="lg:hidden fixed right-4 bottom-20 z-30 w-13 h-13 rounded-2xl bg-[#6374C7] hover:bg-[#5262B5] active:scale-95 text-white shadow-lg shadow-[#6374C7]/30 flex items-center justify-center transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Mobile Fixed Bottom Navigation Bar (56px-64px, within 15% cap with top bar) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#161920]/95 backdrop-blur-md border-t border-[#EAE7E0] dark:border-[#242933] pb-safe"
        aria-label="เมนูนำทางด้านล่าง"
      >
        <div className="grid grid-cols-5 h-15 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#5262B5] dark:text-[#A4B0F5]'
                    : 'text-[#6E7684] dark:text-[#8E98A8]'
                }`}
              >
                <Icon className="w-[21px] h-[21px]" />
                <span className="text-[11px] font-medium leading-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Toasts */}
      <ActivityModal
        open={modalOpen}
        initialActivity={editingActivity}
        defaultDate={modalDefaultDate}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveActivity}
        onDelete={handleDeleteActivity}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        notificationPermission={notifPermission}
        activityCount={activities.length}
        habitCount={habits.length}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onRequestNotifications={handleRequestNotifications}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetSampleData={handleResetSampleData}
        onClearAllData={handleClearAllData}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
