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
  const isActive = useFocusStore(s => s.isActive);
  const session  = useFocusStore(s => s.session);
  const tickSession           = useFarmStore(s => s.tickSession);
  const tickGreenhouseSession = useFarmStore(s => s.tickGreenhouseSession);
  const playerLevel = usePlayerStore(s => s.level);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isDead, setIsDead] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef       = useRef<AppStateStatus>(AppState.currentState);
  const inactiveAtRef     = useRef<number | null>(null);
  const targetNotifiedRef = useRef(false);
  // Android: rastrea si el background actual fue originado por un bloqueo de pantalla.
  // Si es así, ignoramos cualquier background posterior con pantalla encendida (son parte
  // del proceso de desbloqueo: keyguard animation, introducir PIN, etc.) hasta que el
  // app vuelva a 'active'. Solo entonces permitimos que un nuevo background con pantalla
  // encendida sea considerado como cambio de app.
  const wasLockedRef        = useRef(false);
  const androidKillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Accede al store directamente para no capturar referencias que cambian cada render.
  // Dependencias vacías → función estable → el useEffect de AppState no se re-ejecuta
  // en cada tick del intervalo (evita stopListening/startListening cada segundo).
  const _killActiveSession = useCallback(() => {
    const { session: s } = useFocusStore.getState();
    if (s?.activity.type === 'crop' &&
        s.activity.targetRow !== undefined &&
        s.activity.targetCol !== undefined) {
      if (s.activity.isGreenhouse) {
        killActiveGreenhouseCrop(s.activity.targetRow, s.activity.targetCol);
      } else {
        killActiveCrop(s.activity.targetRow, s.activity.targetCol);
      }
    }
    useFocusStore.getState().killSession();
    dismissSessionNotification();
    feedbackSessionFail();
    setIsDead(true);
  }, []);

  // ── AppState: matar solo al cambiar de app, no al bloquear ────────────────
  useEffect(() => {
    if (Platform.OS === 'android') {
      ScreenLockDetector.startListening();
    }

    const sub = AppState.addEventListener('change', (next) => {
      const prev = appStateRef.current;
      appStateRef.current = next;

      const { isActive: active, session: currentSession } = useFocusStore.getState();
      if (!active) return;

      // Periodo de gracia: ignorar cambios de AppState en los primeros 3 segundos
      // de la sesión. Previene falsos positivos del diálogo de permisos de notificación
      // en Android 13+ que causa un AppState 'background' momentáneo al inicio.
      if (currentSession && Date.now() - currentSession.startedAt < 3000) return;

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
        if (next === 'active') {
          // App volvió al primer plano: resetear estado y cancelar cualquier kill pendiente.
          wasLockedRef.current = false;
          if (androidKillTimerRef.current) {
            clearTimeout(androidKillTimerRef.current);
            androidKillTimerRef.current = null;
          }
        }

        if (next === 'background') {
          if (ScreenLockDetector.isScreenGoingOff()) {
            // Pantalla apagada → bloqueo. Marcar y cancelar cualquier timer existente.
            // Todos los background posteriores con pantalla encendida (keyguard, PIN, Face ID...)
            // serán ignorados hasta que el app vuelva a 'active'.
            wasLockedRef.current = true;
            if (androidKillTimerRef.current) {
              clearTimeout(androidKillTimerRef.current);
              androidKillTimerRef.current = null;
            }
          } else if (!wasLockedRef.current) {
            // Pantalla encendida Y no venimos de un bloqueo → cambio de app real.
            // 500 ms de gracia por si el usuario vuelve inmediatamente.
            if (androidKillTimerRef.current) clearTimeout(androidKillTimerRef.current);
            androidKillTimerRef.current = setTimeout(() => {
              androidKillTimerRef.current = null;
              const { isActive: stillActive } = useFocusStore.getState();
              if (!stillActive) return;
              // Si el usuario bloqueó mientras esperábamos, no matar.
              if (ScreenLockDetector.isScreenGoingOff()) return;
              _killActiveSession();
            }, 500);
          }
          // else: pantalla encendida pero wasLockedRef=true → proceso de desbloqueo → ignorar.
        }
      }
    });

    return () => {
      sub.remove();
      if (androidKillTimerRef.current) {
        clearTimeout(androidKillTimerRef.current);
        androidKillTimerRef.current = null;
      }
    };
  }, [isActive, _killActiveSession]);

  useEffect(() => {
    if (!isActive && !session) {
      setIsDead(false);
      setElapsedMs(0);
    }
  }, [isActive, session]);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        const focusState = useFocusStore.getState();
        const ms = focusState.getElapsedMs();
        setElapsedMs(ms);
        const s = focusState.session;

        // Notificar cuando se alcanza el objetivo de tiempo (sólo una vez)
        if (
          s?.targetDurationMs &&
          ms >= s.targetDurationMs &&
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
              title: labels[s.activity.type] ?? 'Objetivo alcanzado',
              body: '¡Ya puedes volver a la app y recoger tus recompensas!',
            },
            trigger: null,
          }).catch(() => {});
        }

        if (s?.activity.type === 'crop' &&
            s.activity.targetRow !== undefined &&
            s.activity.targetCol !== undefined) {
          if (s.activity.isGreenhouse) {
            tickGreenhouseSession(s.activity.targetRow, s.activity.targetCol, ms);
          } else {
            tickSession(s.activity.targetRow, s.activity.targetCol, ms);
          }
        }
      }, TICK_MS);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isActive]);

  const startSession = useCallback(
    (mode: FocusMode, activity: FocusActivity, targetDurationMs?: number) => {
      setIsDead(false);
      setElapsedMs(0);
      targetNotifiedRef.current = false;
      useFocusStore.getState().startSession(mode, activity, targetDurationMs);
      feedbackSessionStart();

      const labels: Record<string, string> = {
        crop: 'Cultivando', mine: 'Minando',
        forest: 'Talando', river: 'Pescando (rio)', sea: 'Pescando (mar)',
      };
      showSessionNotification(labels[activity.type] ?? 'Sesion');
    },
    []
  );

  // endSession only handles the crop case (needs tile coordinates from session).
  // Mine, forest, river rewards are applied by each tab after calling this.
  const endSession = useCallback(() => {
    const focusState = useFocusStore.getState();
    const s = focusState.session;
    const result = focusState.completeSession();
    dismissSessionNotification();
    feedbackSessionComplete();

    if (!s || !result.success) return result;

    usePlayerStore.getState().incrementMissionProgress('focus_60', result.elapsedMs);

    if (s.activity.type === 'crop' &&
        s.activity.targetRow !== undefined &&
        s.activity.targetCol !== undefined) {
      if (s.activity.isGreenhouse) {
        establishGreenhouseCrop(s.activity.targetRow, s.activity.targetCol);
      } else {
        establishCrop(s.activity.targetRow, s.activity.targetCol);
      }
    }

    return result;
  }, []);

  const streak       = useFocusStore(s => s.currentStreak);
  const todayFocusMs = useFocusStore(s => s.totalFocusMsToday);

  return {
    isActive,
    isDead,
    elapsedMs,
    session,
    streak,
    todayFocusMs,
    startSession,
    endSession,
  };
}
