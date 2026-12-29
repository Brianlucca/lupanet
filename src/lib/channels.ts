import type { Band, BandRecommendation, ChannelLoad, Connection, Network, WifiStatus } from '../types';
import { GOOD_RSSI } from './signal';

const range = (from: number, to: number, step: number) =>
  Array.from({ length: (to - from) / step + 1 }, (_, i) => from + i * step);

const CHANNELS: Record<Band, number[]> = {
  '2.4': range(1, 13, 1),
  '5': [...range(36, 64, 4), ...range(100, 144, 4), ...range(149, 165, 4)],
  '6': range(5, 229, 16),
};

const PREFERRED: Record<Band, number[]> = {
  '2.4': [1, 6, 11],
  '5': [...range(36, 48, 4), ...range(149, 161, 4), ...range(52, 64, 4), ...range(100, 144, 4), 165],
  '6': CHANNELS['6'],
};

export const BAND_LABEL: Record<Band, string> = { '2.4': '2,4 GHz', '5': '5 GHz', '6': '6 GHz' };

export function bandOf(frequency: number): Band {
  if (frequency < 3000) return '2.4';
  return frequency < 5925 ? '5' : '6';
}

export function channelOf(frequency: number): number {
  if (frequency === 2484) return 14;
  if (frequency === 5935) return 2;
  const base = { '2.4': 2407, '5': 5000, '6': 5950 }[bandOf(frequency)];
  return Math.round((frequency - base) / 5);
}

function frequencyOf(channel: number, band: Band): number {
  return { '2.4': 2407, '5': 5000, '6': 5950 }[band] + channel * 5;
}

function overlapOf(network: Network, frequency: number): number {
  const width = network.widthMhz || 20;
  const center = network.centerFrequency || network.frequency;
  const start = Math.max(center - width / 2, frequency - 10);
  const end = Math.min(center + width / 2, frequency + 10);
  return Math.max(0, end - start) / 20;
}

function strengthOf(rssi: number): number {
  return Math.min(1, Math.max(0.05, (rssi + 95) / 60));
}

export function loadAt(networks: Network[], frequency: number, ownBssid?: string) {
  const overlapping = networks.filter(
    (n) =>
      n.bssid !== ownBssid &&
      bandOf(n.frequency) === bandOf(frequency) &&
      overlapOf(n, frequency) > 0,
  );
  const load = overlapping.reduce(
    (sum, n) => sum + strengthOf(n.rssi) * overlapOf(n, frequency),
    0,
  );
  return { load: Math.round(load * 100) / 100, count: overlapping.length };
}

export function channelLoad(networks: Network[], band: Band, ownBssid?: string): ChannelLoad[] {
  return CHANNELS[band].map((channel) => ({
    channel,
    ...loadAt(networks, frequencyOf(channel, band), ownBssid),
  }));
}

export function bestChannel(networks: Network[], band: Band, ownBssid?: string): number | null {
  if (networks.length === 0) return null;
  const loads = new Map(channelLoad(networks, band, ownBssid).map((c) => [c.channel, c.load]));
  return PREFERRED[band].reduce((best, channel) =>
    loads.get(channel)! < loads.get(best)! ? channel : best,
  );
}

function supportedBands(status: WifiStatus): Band[] {
  const bands: Band[] = [];
  if (status.supports6GHz) bands.push('6');
  if (status.supports5GHz) bands.push('5');
  return [...bands, '2.4'];
}

function ownSignals(networks: Network[], conn: Connection): Map<Band, number> {
  const signals = new Map<Band, number>([[bandOf(conn.frequency), conn.rssi]]);
  for (const n of networks) {
    if (conn.ssid === null || n.ssid !== conn.ssid) continue;
    const band = bandOf(n.frequency);
    signals.set(band, Math.max(n.rssi, signals.get(band) ?? n.rssi));
  }
  return signals;
}

function bestOwnBand(signals: Map<Band, number>, bands: Band[]): BandRecommendation {
  const seen = bands.filter((b) => signals.has(b));
  const fast = seen.find((b) => b !== '2.4' && signals.get(b)! >= GOOD_RSSI);
  if (fast) {
    return {
      band: fast,
      reason: `Sua rede chega com bom sinal em ${BAND_LABEL[fast]}, faixa mais rápida e menos disputada.`,
    };
  }
  const strongest = seen.reduce((best, b) => (signals.get(b)! > signals.get(best)! ? b : best));
  if (seen.length === 1) {
    return { band: strongest, reason: `Sua rede só apareceu em ${BAND_LABEL[strongest]}.` };
  }
  if (signals.has('2.4')) {
    return {
      band: '2.4',
      reason: 'O sinal nas faixas rápidas está fraco aqui; 2,4 GHz alcança mais longe.',
    };
  }
  return { band: strongest, reason: `${BAND_LABEL[strongest]} tem o sinal mais forte aqui.` };
}

function quietestBand(networks: Network[], bands: Band[]): BandRecommendation {
  const loadOf = (band: Band) => {
    const best = bestChannel(networks, band);
    return best === null ? 0 : loadAt(networks, frequencyOf(best, band)).load;
  };
  const band = bands.reduce((best, b) => (loadOf(b) < loadOf(best) ? b : best));
  return { band, reason: `${BAND_LABEL[band]} é a faixa menos disputada por redes vizinhas.` };
}

export function bestBand(
  networks: Network[],
  conn: Connection | null,
  status: WifiStatus,
): BandRecommendation {
  const bands = supportedBands(status);
  return conn ? bestOwnBand(ownSignals(networks, conn), bands) : quietestBand(networks, bands);
}
