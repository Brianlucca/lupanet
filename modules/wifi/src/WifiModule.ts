import { NativeModule, requireOptionalNativeModule } from 'expo';

import type {
  Connection,
  Device,
  DnsResult,
  PingResult,
  ScanSnapshot,
  TraceHop,
  WifiStatus,
} from './Wifi.types';

declare class WifiModule extends NativeModule {
  getStatus(): Promise<WifiStatus>;
  getConnection(): Promise<Connection | null>;
  scan(): Promise<ScanSnapshot>;
  ping(host: string, count: number, timeoutMs: number): Promise<PingResult>;
  resolve(host: string): Promise<string | null>;
  traceHop(ip: string, ttl: number, timeoutMs: number): Promise<TraceHop>;
  dnsQuery(server: string, domain: string, timeoutMs: number): Promise<DnsResult>;
  discoverDevices(timeoutMs: number): Promise<Device[]>;
  clearWebData(): Promise<void>;
}

const nativo = requireOptionalNativeModule<WifiModule>('Wifi');

const recusar = () => Promise.reject(new Error('WIFI_INDISPONIVEL'));

const ausente = {
  getStatus: recusar,
  getConnection: recusar,
  scan: recusar,
  ping: recusar,
  resolve: recusar,
  traceHop: recusar,
  dnsQuery: recusar,
  discoverDevices: recusar,
  clearWebData: () => Promise.resolve(),
};

export const wifiDisponivel = nativo !== null;

export default nativo ?? (ausente as unknown as WifiModule);
