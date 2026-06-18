import { NativeModule, requireNativeModule } from 'expo';

interface ScreenLockDetectorModule extends NativeModule {
  // Devuelve true si la pantalla se está apagando (bloqueo inminente).
  // Llámalo cuando AppState cambia a 'background' en Android.
  isScreenGoingOff(): boolean;
  // Registra el receiver. Llamar una vez al montar la app.
  startListening(): void;
  // Libera el receiver. Llamar al desmontar.
  stopListening(): void;
}

let module: ScreenLockDetectorModule;
try {
  module = requireNativeModule('ScreenLockDetector');
} catch {
  // En Expo Go o iOS: stub que siempre devuelve false (sin pantalla apagándose)
  module = {
    isScreenGoingOff: () => false,
    startListening:   () => {},
    stopListening:    () => {},
    addListener:      () => ({ remove: () => {} }),
    removeAllListeners: () => {},
  } as any;
}

export default module;
