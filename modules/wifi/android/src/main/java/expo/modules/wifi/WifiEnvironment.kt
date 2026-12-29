package expo.modules.wifi

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.wifi.WifiManager
import android.os.Build
import android.provider.Settings

class WifiEnvironment(val context: Context) {
  val wifi = context.getSystemService(Context.WIFI_SERVICE) as WifiManager
  val connectivity = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

  fun status(): Map<String, Any?> = mapOf(
    "wifiEnabled" to wifi.isWifiEnabled,
    "locationEnabled" to isLocationEnabled(),
    "hasFineLocation" to hasFineLocation(),
    "supports5GHz" to wifi.is5GHzBandSupported,
    "supports6GHz" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && wifi.is6GHzBandSupported)
  )

  fun requireWifiOn() {
    if (!wifi.isWifiEnabled) throw WifiException.wifiOff()
  }

  fun requireLocationAccess() {
    if (!hasFineLocation()) throw WifiException.noPermission()
    if (!isLocationEnabled()) throw WifiException.locationOff()
  }

  @Suppress("DEPRECATION")
  fun wifiNetwork(): Network? = connectivity.allNetworks.firstOrNull { network ->
    val capabilities = connectivity.getNetworkCapabilities(network)
    capabilities != null &&
      capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) &&
      !capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
  }

  fun requireWifiNetwork(): Network {
    requireWifiOn()
    return wifiNetwork() ?: throw WifiException.notConnected()
  }

  fun wifiBypass(): Network? {
    val active = connectivity.activeNetwork?.let { connectivity.getNetworkCapabilities(it) }
    val usesCellular = active != null &&
      active.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) &&
      !active.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
    return if (usesCellular) wifiNetwork() else null
  }

  private fun hasFineLocation() =
    context.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) ==
      PackageManager.PERMISSION_GRANTED

  @Suppress("DEPRECATION")
  private fun isLocationEnabled(): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      val manager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
      return manager.isLocationEnabled
    }
    return Settings.Secure.getInt(
      context.contentResolver,
      Settings.Secure.LOCATION_MODE,
      Settings.Secure.LOCATION_MODE_OFF
    ) != Settings.Secure.LOCATION_MODE_OFF
  }
}
