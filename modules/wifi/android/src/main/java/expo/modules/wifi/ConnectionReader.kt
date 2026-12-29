package expo.modules.wifi

import android.net.ConnectivityManager
import android.net.LinkProperties
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.wifi.WifiInfo
import android.net.wifi.WifiManager
import android.os.Build
import androidx.annotation.RequiresApi
import java.net.Inet4Address
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.withTimeoutOrNull

private const val CALLBACK_TIMEOUT_MS = 1_500L
private const val INVALID_RSSI = -127

class ConnectionReader(private val env: WifiEnvironment) {
  @Suppress("DEPRECATION")
  suspend fun read(): Map<String, Any?>? {
    env.requireWifiOn()
    env.requireLocationAccess()
    val network = env.wifiNetwork() ?: return null
    val live = env.wifi.connectionInfo
    val identity = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) identifiedInfo() ?: live else live
    val rssi = live.rssi.takeIf { it > INVALID_RSSI } ?: identity.rssi
    if (rssi <= INVALID_RSSI) return null

    val bssid = identity.bssid?.takeUnless { it == "02:00:00:00:00:00" }
    val link = env.connectivity.getLinkProperties(network)
    val address = link?.linkAddresses?.firstOrNull { it.address is Inet4Address }

    return mapOf(
      "ssid" to cleanSsid(identity.ssid),
      "bssid" to bssid,
      "rssi" to rssi,
      "frequency" to live.frequency,
      "txMbps" to speed(if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) live.txLinkSpeedMbps else live.linkSpeed),
      "rxMbps" to speed(if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) live.rxLinkSpeedMbps else -1),
      "standard" to if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) standardOf(live.wifiStandard) else null,
      "security" to securityOfConnection(identity, bssid),
      "ip" to address?.address?.hostAddress,
      "prefixLength" to address?.prefixLength,
      "gateway" to link?.let { gatewayOf(it) },
      "dnsServers" to (link?.dnsServers?.mapNotNull { it.hostAddress } ?: emptyList<String>()),
      "timestamp" to System.currentTimeMillis().toDouble()
    )
  }

  @RequiresApi(Build.VERSION_CODES.S)
  private suspend fun identifiedInfo(): WifiInfo? {
    val result = CompletableDeferred<WifiInfo?>()
    val callback = object : ConnectivityManager.NetworkCallback(FLAG_INCLUDE_LOCATION_INFO) {
      override fun onCapabilitiesChanged(network: Network, capabilities: NetworkCapabilities) {
        result.complete(capabilities.transportInfo as? WifiInfo)
      }
    }
    val request = NetworkRequest.Builder()
      .addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
      .build()
    env.connectivity.registerNetworkCallback(request, callback)
    return try {
      withTimeoutOrNull(CALLBACK_TIMEOUT_MS) { result.await() }
    } finally {
      env.connectivity.unregisterNetworkCallback(callback)
    }
  }

  private fun cleanSsid(raw: String?): String? =
    raw?.takeUnless { it == WifiManager.UNKNOWN_SSID }?.removeSurrounding("\"")?.ifEmpty { null }

  private fun speed(mbps: Int): Int? = mbps.takeIf { it > 0 }

  private fun gatewayOf(link: LinkProperties): String? = link.routes
    .firstOrNull { it.isDefaultRoute && it.gateway is Inet4Address }
    ?.gateway
    ?.hostAddress

  @Suppress("DEPRECATION")
  private fun securityOfConnection(info: WifiInfo, bssid: String?): String {
    val scanned = env.wifi.scanResults.firstOrNull { it.BSSID == bssid }
    if (scanned != null) return securityOf(scanned.capabilities)
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return "unknown"
    return securityOfType(info.currentSecurityType)
  }
}
