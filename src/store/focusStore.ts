import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';

export type FocusMode = 'free' | 'timed';
export type ActivityType = 'crop' | 'mine' | 'forest' | 'river' | 'sea';

export interface FocusActivity {
  type: ActivityType;
  cropId?: string;
  targetRow?: number;
  targetCol?: number;
  isGreenhouse?: boolean;
}

interface FocusSession {
  mode: FocusMode;
  targetDurationMs: number | null;
  activity: FocusActivity;
  startedAt: number;   // wall-clock timestamp — timer = now - startedAt, always running
  dead: boolean;
}

interface FocusState {
  isActive: boolean;
  session: FocusSession | null;
  totalFocusMsAllTime: number;
  totalFocusMsToday: number;
  lastActiveDate: string;
  currentStreak: number;
  longestStreak: number;
  totalSessionsCompleted: number;
  sessionsByType: Record<string, number>;

  startSession: (mode: FocusMode, activity: FocusActivity, targetDurationMs?: number) => void;
  killSession: () => void;
  completeSession: () => { elapsedMs: number; success: boolean };
  getElapsedMs: () => number;
  checkDateReset: () => void;
}

const TODAY = () => new Date().toISOString().slice(0, 10);

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      isActive: false,
      session: null,
      totalFocusMsAllTime: 0,
      totalFocusMsToday: 0,
      lastActiveDate: '',
      currentStreak: 0,
      longestStreak: 0,
      totalSessionsCompleted: 0,
      sessionsByType: {},

      startSession: (mode, activity, targetDurationMs) => {
        const today = TODAY();
        const { lastActiveDate, currentStreak } = get();
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const newStreak =
          lastActiveDate === yesterday ? currentStreak + 1
          : lastActiveDate === today   ? currentStreak
          : 1;

        set({
          isActive: true,
          session: {
            mode,
            targetDurationMs: targetDurationMs ?? null,
            activity,
            startedAt: Date.now(),
            dead: false,
          },
          lastActiveDate: today,
          currentStreak: newStreak,
        });
      },

      // Salir de la app → sesión muerta
      killSession: () => {
        const { session } = get();
        if (!session) return;
        set({ isActive: false, session: { ...session, dead: true } });
        setTimeout(() => set({ session: null }), 3000);
      },

      completeSession: () => {
        const { session, totalFocusMsAllTime, totalFocusMsToday, currentStreak, longestStreak, totalSessionsCompleted, sessionsByType } = get();
        if (!session || session.dead) return { elapsedMs: 0, success: false };

        const elapsedMs = get().getElapsedMs();
        const success = session.mode === 'free' ? true : elapsedMs >= (session.targetDurationMs ?? 0);

        const type = session.activity.type;
        set({
          isActive: false,
          session: null,
          totalFocusMsAllTime: totalFocusMsAllTime + elapsedMs,
          totalFocusMsToday: totalFocusMsToday + elapsedMs,
          longestStreak: Math.max(longestStreak, currentStreak),
          totalSessionsCompleted: totalSessionsCompleted + (success ? 1 : 0),
          sessionsByType: success
            ? { ...sessionsByType, [type]: (sessionsByType[type] ?? 0) + 1 }
            : sessionsByType,
        });
        return { elapsedMs, success };
      },

      checkDateReset: () => {
        const today = TODAY();
        const { lastActiveDate } = get();
        if (lastActiveDate && lastActiveDate !== today) {
          set({ totalFocusMsToday: 0 });
        }
      },

      getElapsedMs: () => {
        const { session } = get();
        if (!session || session.dead) return 0;
        return Math.max(0, Date.now() - session.startedAt);
      },
    }),
    {
      name: 'focus_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
