package expo.modules.wifi

import expo.modules.kotlin.exception.CodedException

class WifiException private constructor(code: String, message: String) :
  CodedException(code, message, null) {
  companion object {
    fun noPermission() = WifiException("NO_PERMISSION", "Fine location permission not granted")
    fun locationOff() = WifiException("LOCATION_OFF", "Location is turned off")
    fun wifiOff() = WifiException("WIFI_OFF", "Wi-Fi is turned off")
    fun notConnected() = WifiException("NOT_CONNECTED", "Not connected to a Wi-Fi network")
    fun noContext() = WifiException("NOT_CONNECTED", "Android context unavailable")
  }
}
