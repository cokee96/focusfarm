package expo.modules.screenlockdetector

import android.content.Context
import android.os.PowerManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScreenLockDetectorModule : Module() {

  override fun definition() = ModuleDefinition {
    Name("ScreenLockDetector")

    // No-op: ya no necesitamos BroadcastReceiver porque usamos PowerManager.isInteractive()
    Function("startListening") {}
    Function("stopListening") {}

    // Devuelve true si la pantalla está apagada en este momento.
    // PowerManager.isInteractive() es síncrono — no hay race condition con AppState.
    // Cuando el usuario bloquea: pantalla apagada → isInteractive()=false → devuelve true → no matamos sesión.
    // Cuando el usuario cambia de app: pantalla encendida → isInteractive()=true → devuelve false → matamos sesión.
    Function("isScreenGoingOff") {
      val ctx = appContext.reactContext ?: return@Function false
      val pm = ctx.getSystemService(Context.POWER_SERVICE) as? PowerManager
      val isInteractive = pm?.isInteractive ?: true
      !isInteractive
    }
  }
}
