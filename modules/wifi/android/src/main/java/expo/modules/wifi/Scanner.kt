package expo.modules.wifi

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.wifi.ScanResult
import android.net.wifi.WifiManager
import android.os.Build
import android.os.SystemClock
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeoutOrNull

private const val SCAN_TIMEOUT_MS = 10_000L

class Scanner(private val env: WifiEnvironment) {
  private val mutex = Mutex()

  suspend fun scan(): Map<String, Any?> = mutex.withLock {
    env.requireWifiOn()
    env.requireLocationAccess()
    val fresh = requestScan()
    val results = env.wifi.scanResults
    mapOf(
      "networks" to results.map { toNetwork(it) },
      "fresh" to fresh,
      "timestamp" to timestampOf(results).toDouble()
    )
  }

  @Suppress("DEPRECATION")
  private suspend fun requestScan(): Boolean {
    val updated = CompletableDeferred<Boolean>()
    val receiver = object : BroadcastReceiver() {
      override fun onReceive(context: Context, intent: Intent) {
        updated.complete(intent.getBooleanExtra(WifiManager.EXTRA_RESULTS_UPDATED, false))
      }
    }
    register(receiver)
    return try {
      env.wifi.startScan() && withTimeoutOrNull(SCAN_TIMEOUT_MS) { updated.await() } == true
    } finally {
      env.context.unregisterReceiver(receiver)
    }
  }

  private fun register(receiver: BroadcastReceiver) {
    val filter = IntentFilter(WifiManager.SCAN_RESULTS_AVAILABLE_ACTION)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      env.context.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
    } else {
      env.context.registerReceiver(receiver, filter)
    }
  }

  private fun timestampOf(results: List<ScanResult>): Long {
    val newest = results.maxOfOrNull { it.timestamp } ?: return System.currentTimeMillis()
    return System.currentTimeMillis() - (SystemClock.elapsedRealtime() - newest / 1_000)
  }

  @Suppress("DEPRECATION")
  private fun toNetwork(result: ScanResult): Map<String, Any?> = mapOf(
    "ssid" to (result.SSID ?: ""),
    "bssid" to result.BSSID,
    "rssi" to result.level,
    "frequency" to result.frequency,
    "centerFrequency" to centerOf(result),
    "widthMhz" to widthOf(result.channelWidth),
    "security" to securityOf(result.capabilities),
    "wps" to ("WPS" in result.capabilities),
    "standard" to if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) standardOf(result.wifiStandard) else null
  )

  private fun centerOf(result: ScanResult): Int {
    val width = widthOf(result.channelWidth)
    val center = when {
      width == 20 -> result.frequency
      width >= 160 && result.centerFreq1 > 0 -> result.centerFreq1
      else -> result.centerFreq0
    }
    return center.takeIf { it > 0 } ?: result.frequency
  }

  private fun widthOf(channelWidth: Int): Int = when (channelWidth) {
    ScanResult.CHANNEL_WIDTH_40MHZ -> 40
    ScanResult.CHANNEL_WIDTH_80MHZ, ScanResult.CHANNEL_WIDTH_80MHZ_PLUS_MHZ -> 80
    ScanResult.CHANNEL_WIDTH_160MHZ -> 160
    ScanResult.CHANNEL_WIDTH_320MHZ -> 320
    else -> 20
  }
}
