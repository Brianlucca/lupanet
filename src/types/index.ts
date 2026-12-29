import type { Band, Connection, Network } from '../../modules/wifi/src/Wifi.types';

import type { SpeedValues } from '@/features/velocidade/lib/speed';

export type * from '../../modules/wifi/src/Wifi.types';

export type SignalLevel = 'otimo' | 'bom' | 'fraco' | 'ruim';

export interface SignalSample {
  t: number;
  rssi: number | null;
}

export interface SignalDrop {
  start: number;
  end: number;
}

export interface ChannelLoad {
  channel: number;
  load: number;
  count: number;
}

export interface BandRecommendation {
  band: Band;
  reason: string;
}

export interface PingStats {
  avg: number | null;
  jitter: number | null;
  lossPct: number;
}

export type UseCase = '4k' | 'jogo' | 'video';

export type Verdict = 'sim' | 'talvez' | 'nao';

export interface UseVerdict {
  use: UseCase;
  verdict: Verdict;
  reason: string;
}

export interface Tip {
  id: string;
  problem: string;
  action: string;
  screen: 'sinal' | 'canais' | 'comodos' | 'roteador' | 'seguranca' | 'ping' | 'dns' | null;
}

export interface ScoreInput {
  conn: Connection;
  networks: Network[];
  stats?: PingStats;
}

export interface Score {
  value: number;
  tips: Tip[];
}

export type ComparisonVerdict = 'melhor' | 'igual' | 'pior';

export interface Comparison {
  deltaDb: number;
  verdict: ComparisonVerdict;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  ssid: string | null;
  rssi: number;
  frequency: number;
  score: number | null;
  stats: PingStats | null;
}

export interface Room {
  id: string;
  name: string;
  timestamp: number;
  ssid: string | null;
  rssi: number;
  frequency: number;
  stats: PingStats | null;
}

export type RouterSlot = 'before' | 'after';

export interface RouterTest {
  before: SignalSample[] | null;
  after: SignalSample[] | null;
}

export interface SpeedTest extends SpeedValues {
  id: string;
  timestamp: number;
  site: string;
  ssid: string | null;
  name?: string;
}

export interface ReportData {
  generatedAt: number;
  conn: Connection | null;
  score: Score | null;
  securityIssues: string[] | null;
  rooms: Room[];
  history: HistoryEntry[];
  speedTests: SpeedTest[];
}
