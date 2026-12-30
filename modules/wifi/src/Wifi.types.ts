export type Band = '2.4' | '5' | '6';

export type Security = 'open' | 'owe' | 'wep' | 'wpa' | 'wpa2' | 'wpa3' | 'unknown';

export type WifiErrorCode = 'NO_PERMISSION' | 'LOCATION_OFF' | 'WIFI_OFF' | 'NOT_CONNECTED';

export interface WifiStatus {
  wifiEnabled: boolean;
  locationEnabled: boolean;
  hasFineLocation: boolean;
  supports5GHz: boolean;
  supports6GHz: boolean;
}

export interface Connection {
  ssid: string | null;
  bssid: string | null;
  rssi: number;
  frequency: number;
  txMbps: number | null;
  rxMbps: number | null;
  standard: number | null;
  security: Security;
  ip: string | null;
  prefixLength: number | null;
  gateway: string | null;
  dnsServers: string[];
  timestamp: number;
}

export interface Network {
  ssid: string;
  bssid: string;
  rssi: number;
  frequency: number;
  centerFrequency: number;
  widthMhz: number;
  security: Security;
  wps: boolean;
  standard: number | null;
}

export interface ScanSnapshot {
  networks: Network[];
  fresh: boolean;
  timestamp: number;
}

export interface PingResult {
  host: string;
  method: 'icmp' | 'tcp';
  samplesMs: (number | null)[];
}

export interface TraceHop {
  ip: string | null;
  ms: number | null;
  reached: boolean;
}

export interface DnsResult {
  server: string;
  ms: number | null;
  error: string | null;
}

export interface Device {
  ip: string;
  name: string | null;
  isGateway: boolean;
  isSelf: boolean;
}
