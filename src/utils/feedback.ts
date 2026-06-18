import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';

// ─── Sound preloading ─────────────────────────────────────────────────────────
// Coloca ficheros MP3/WAV en assets/sounds/ con estos nombres exactos.
// Si un fichero no existe, el sonido se ignora silenciosamente.
const SOUND_FILES: Record<string, any> = {
  // success:  require('../../assets/sounds/success.mp3'),
  // error:    require('../../assets/sounds/error.mp3'),
  // plant:    require('../../assets/sounds/plant.mp3'),
  // coin:     require('../../assets/sounds/coin.mp3'),
  // ding:     require('../../assets/sounds/ding.mp3'),
};

const soundCache: Record<string, Audio.Sound> = {};

async function preloadSounds() {
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: false });
  for (const [key, file] of Object.entries(SOUND_FILES)) {
    try {
      const { sound } = await Audio.Sound.createAsync(file, { volume: 0.6 });
      soundCache[key] = sound;
    } catch {}
  }
}

async function play(key: string) {
  const sound = soundCache[key];
  if (!sound) return;
  try {
    await sound.setPositionAsync(0);
    await sound.playAsync();
  } catch {}
}

// Llama una vez al arrancar la app (en useAppInit)
export async function initFeedback() {
  await preloadSounds();
}

// ─── Feedback events ──────────────────────────────────────────────────────────

export async function feedbackSessionStart() {
  await Promise.all([
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
    play('ding'),
  ]);
}

export async function feedbackSessionComplete() {
  await Promise.all([
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    play('success'),
  ]);
}

export async function feedbackSessionFail() {
  // Doble pulso fuerte — error claro
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  await play('error');
}

export async function feedbackTargetReached() {
  // Notificación suave — objetivo alcanzado pero sesión continúa
  await Promise.all([
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    play('ding'),
  ]);
}

export async function feedbackPlant() {
  await Promise.all([
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    play('plant'),
  ]);
}

export async function feedbackPurchase() {
  await Promise.all([
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    play('coin'),
  ]);
}

export async function feedbackTap() {
  // Tap ligero para interacciones de UI
  if (Platform.OS !== 'web') {
    await Haptics.selectionAsync();
  }
}
