package expo.modules.wifi

import android.net.wifi.ScanResult
import android.net.wifi.WifiInfo

fun standardOf(value: Int): Int? = value.takeIf { it != ScanResult.WIFI_STANDARD_UNKNOWN }

fun securityOf(capabilities: String): String = when {
  "OWE_TRANSITION" in capabilities -> "open"
  "SAE" in capabilities || "SUITE_B" in capabilities || "SUITE-B" in capabilities -> "wpa3"
  "OWE" in capabilities -> "owe"
  "WPA2" in capabilities || "RSN" in capabilities -> "wpa2"
  "WPA-" in capabilities -> "wpa"
  "WEP" in capabilities -> "wep"
  "WAPI" in capabilities || "DPP" in capabilities || "EAP" in capabilities -> "unknown"
  else -> "open"
}

fun securityOfType(type: Int): String = when (type) {
  WifiInfo.SECURITY_TYPE_OPEN -> "open"
  WifiInfo.SECURITY_TYPE_OWE -> "owe"
  WifiInfo.SECURITY_TYPE_WEP -> "wep"
  WifiInfo.SECURITY_TYPE_PSK, WifiInfo.SECURITY_TYPE_EAP -> "wpa2"
  WifiInfo.SECURITY_TYPE_SAE,
  WifiInfo.SECURITY_TYPE_EAP_WPA3_ENTERPRISE,
  WifiInfo.SECURITY_TYPE_EAP_WPA3_ENTERPRISE_192_BIT -> "wpa3"
  else -> "unknown"
}
