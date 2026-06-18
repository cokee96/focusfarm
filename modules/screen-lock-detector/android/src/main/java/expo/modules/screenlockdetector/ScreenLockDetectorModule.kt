package expo.modules.screenlockdetector

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.SystemClock
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScreenLockDetectorModule : Module() {

  // Timestamp de la última vez que la pantalla se apagó (ms desde boot)
  private var screenOffAt: Long = -1L
  private var receiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("ScreenLockDetector")

    Function("startListening") {
      val ctx = appContext.reactContext ?: return@Function
      if (receiver != null) return@Function

      receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
          if (intent.action == Intent.ACTION_SCREEN_OFF) {
            screenOffAt = SystemClock.elapsedRealtime()
          }
        }
      }
      val filter = IntentFilter(Intent.ACTION_SCREEN_OFF)
      ctx.registerReceiver(receiver, filter)
    }

    Function("stopListening") {
      val ctx = appContext.reactContext ?: return@Function
      receiver?.let { ctx.unregisterReceiver(it) }
      receiver = null
      screenOffAt = -1L
    }

    // Devuelve true si la pantalla se apagó en los últimos 600ms.
    // Ese intervalo cubre el tiempo entre ACTION_SCREEN_OFF y que AppState
    // notifique 'background', sin margen de falsos positivos.
    Function("isScreenGoingOff") {
      if (screenOffAt < 0) return@Function false
      val elapsed = SystemClock.elapsedRealtime() - screenOffAt
      screenOffAt = -1L  // resetear para el siguiente evento
      elapsed < 600L
    }
  }
}
