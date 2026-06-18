import { useEffect, useRef, useState, useCallback } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import Constants from 'expo-constants';
import ScreenLockDetector from '../../modules/screen-lock-detector/src';
import { useFocusStore, FocusActivity, FocusMode } from '../store/focusStore';
import { useFarmStore } from '../store/farmStore';
import {
  establishCrop, killActiveCrop,
  establishGreenhouseCrop, killActiveGreenhouseCrop,
} from '../engine/cropEngine';
import { applyResourceRewards, calcWoodFromSession, calcMineDrops } from '../engine/resourceEngine';
import { usePlayerStore } from '../store/playerStore';
import {
  feedbackSessionStart, feedbackSessionComplete,
  feedbackSessionFail, feedbackTargetReached,
} from '../utils/feedback';

const TICK_MS = 1000;
const IS_EXPO_GO = Constants.appOwnership === 'expo';

// Expo Go SDK 53 eliminó las push notifications del módulo — require dinámico evita el crash
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Notifications = IS_EXPO_GO ? null : (require('expo-notifications') as typeof import('expo-notifications'));

if (!IS_EXPO_GO && Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: false,
      shouldShowList: false,
    }),
  });
}

let activeNotificationId: string | null = null;

async function showSessionNotification(activityLabel: string) {
  if (IS_EXPO_GO || !Notifications) return;
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    activeNotificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'FocusFarm — Sesion activa',
        body: `${activityLabel} en progreso. ¡Mantén el móvil guardado!`,
        sticky: true,
      },
      trigger: null,
    });
  } catch {}
}

async function dismissSessionNotification() {
  if (IS_EXPO_GO || !Notifications || !activeNotificationId) return;
  await Notifications.dismissNotificationAsync(activeNotificationId).catch(() => {});
  activeNotificationId = null;
}

export function useFocusTimer() {
  const store = useFocusStore();
  const tickSession           = useFarmStore(s => s.tickSession);
  const tickGreenhouseSession = useFarmStore(s => s.tickGreenhouseSession);
  const playerLevel = usePlayerStore(s => s.level);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isDead, setIsDead] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef      = useRef<AppStateStatus>(AppState.currentState);
  const inactiveAtRef    = useRef<number | null>(null);
  const targetNotifiedRef = useRef(false);

  const _killActiveSession = useCallback(() => {
    const { session } = store;
    if (session?.activity.type === 'crop' &&
        session.activity.targetRow !== undefined &&
        session.activity.targetCol !== undefined) {
      if (session.activity.isGreenhouse) {
        killActiveGreenhouseCrop(session.activity.targetRow, session.activity.targetCol);
      } else {
        killActiveCrop(session.activity.targetRow, session.activity.targetCol);
      }
    }
    store.killSession();
    dismissSessionNotification();
    feedbackSessionFail();
    setIsDead(true);
  }, [store]);

  // ── AppState: matar solo al cambiar de app, no al bloquear ────────────────
  useEffect(() => {
    if (Platform.OS === 'android') {
      ScreenLockDetector.startListening();
    }

    const sub = AppState.addEventListener('change', (next) => {
      const prev = appStateRef.current;
      appStateRef.current = next;

      if (!store.isActive) return;

      if (Platform.OS === 'ios') {
        // iOS: bloquear → active→inactive (permanece varios segundos) →background
        //      cambiar app → active→inactive→background en <500ms
        // Umbral 2500ms distingue ambos casos de forma fiable.
        if (prev === 'active' && next === 'inactive') {
          inactiveAtRef.current = Date.now();
        }
        if (prev === 'inactive' && next === 'background') {
          const elapsed = inactiveAtRef.current
            ? Date.now() - inactiveAtRef.current
            : Infinity;
          inactiveAtRef.current = null;
          if (elapsed < 2500) {
            _killActiveSession();
          }
        }
        if (next === 'active') {
          inactiveAtRef.current = null;
        }
      }

      if (Platform.OS === 'android') {
        // ACTION_SCREEN_OFF llega al BroadcastReceiver antes de que AppState
        // notifique 'background' → isScreenGoingOff() detecta si fue bloqueo.
        if (next === 'background') {
          const isLock = ScreenLockDetector.isScreenGoingOff();
          if (!isLock) {
            _killActiveSession();
          }
        }
      }
    });

    return () => {
      sub.remove();
      if (Platform.OS === 'android') {
        ScreenLockDetector.stopListening();
      }
    };
  }, [store.isActive, _killActiveSession]);

  useEffect(() => {
    if (!store.isActive && !store.session) {
      setIsDead(false);
      setElapsedMs(0);
    }
  }, [store.isActive, store.session]);

  useEffect(() => {
    if (store.isActive) {
      intervalRef.current = setInterval(() => {
        const ms = store.getElapsedMs();
        setElapsedMs(ms);
        const { session } = store;

        // Notificar cuando se alcanza el objetivo de tiempo (sólo una vez)
        if (
          session?.targetDurationMs &&
          ms >= session.targetDurationMs &&
          !targetNotifiedRef.current
        ) {
          targetNotifiedRef.current = true;
          feedbackTargetReached();
          const labels: Record<string, string> = {
            crop: 'Cultivo completado', mine: 'Sesion de mina completada',
            forest: 'Tala completada', river: 'Pesca rio completada', sea: 'Pesca mar completada',
          };
          if (!IS_EXPO_GO && Notifications) Notifications.scheduleNotificationAsync({
            content: {
              title: labels[session.activity.type] ?? 'Objetivo alcanzado',
              body: '¡Ya puedes volver a la app y recoger tus recompensas!',
            },
            trigger: null,
          }).catch(() => {});
        }

        if (session?.activity.type === 'crop' &&
            session.activity.targetRow !== undefined &&
            session.activity.targetCol !== undefined) {
          if (session.activity.isGreenhouse) {
            tickGreenhouseSession(session.activity.targetRow, session.activity.targetCol, ms);
          } else {
            tickSession(session.activity.targetRow, session.activity.targetCol, ms);
          }
        }
      }, TICK_MS);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [store.isActive]);

  const startSession = useCallback(
    (mode: FocusMode, activity: FocusActivity, targetDurationMs?: number) => {
      setIsDead(false);
      setElapsedMs(0);
      targetNotifiedRef.current = false;
      store.startSession(mode, activity, targetDurationMs);
      feedbackSessionStart();

      const labels: Record<string, string> = {
        crop: 'Cultivando', mine: 'Minando',
        forest: 'Talando', river: 'Pescando (rio)', sea: 'Pescando (mar)',
      };
      showSessionNotification(labels[activity.type] ?? 'Sesion');
    },
    [store]
  );

  // endSession only handles the crop case (needs tile coordinates from session).
  // Mine, forest, river rewards are applied by each tab after calling this.
  const endSession = useCallback(() => {
    const { session } = store;
    const result = store.completeSession();
    dismissSessionNotification();
    feedbackSessionComplete();

    if (!session || !result.success) return result;

    usePlayerStore.getState().incrementMissionProgress('focus_60', result.elapsedMs);

    if (session.activity.type === 'crop' &&
        session.activity.targetRow !== undefined &&
        session.activity.targetCol !== undefined) {
      if (session.activity.isGreenhouse) {
        establishGreenhouseCrop(session.activity.targetRow, session.activity.targetCol);
      } else {
        establishCrop(session.activity.targetRow, session.activity.targetCol);
      }
    }

    return result;
  }, [store]);

  return {
    isActive: store.isActive,
    isDead,
    elapsedMs,
    session: store.session,
    streak: store.currentStreak,
    todayFocusMs: store.totalFocusMsToday,
    startSession,
    endSession,
  };
}
