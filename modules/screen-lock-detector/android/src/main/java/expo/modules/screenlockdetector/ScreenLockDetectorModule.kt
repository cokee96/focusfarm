package expo.modules.screenlockdetector

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScreenLockDetectorModule : Module() {

  // true entre ACTION_SCREEN_OFF y la siguiente llamada a isScreenGoingOff().
  // Se resetea también con ACTION_SCREEN_ON para evitar falsos positivos si la
  // pantalla vuelve antes de que AppState notifique 'background'.
  private var screenIsGoingOff: Boolean = false
  private var receiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("ScreenLockDetector")

    Function("startListening") {
      val ctx = appContext.reactContext ?: return@Function
      if (receiver != null) return@Function

      receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
          when (intent.action) {
            Intent.ACTION_SCREEN_OFF -> screenIsGoingOff = true
            Intent.ACTION_SCREEN_ON  -> screenIsGoingOff = false
          }
        }
      }
      val filter = IntentFilter().apply {
        addAction(Intent.ACTION_SCREEN_OFF)
        addAction(Intent.ACTION_SCREEN_ON)
      }
      ctx.registerReceiver(receiver, filter)
    }

    Function("stopListening") {
      val ctx = appContext.reactContext ?: return@Function
      receiver?.let { ctx.unregisterReceiver(it) }
      receiver = null
      screenIsGoingOff = false
    }

    // Devuelve true si la pantalla se está apagando (bloqueo de pantalla).
    // Usa flag booleano en lugar de umbral de tiempo para ser fiable en todos los dispositivos.
    Function("isScreenGoingOff") {
      val result = screenIsGoingOff
      screenIsGoingOff = false
      result
    }
  }
}
