import type { SignalDrop, SignalLevel, SignalSample } from '../types';

export const EXCELLENT_RSSI = -55;
export const GOOD_RSSI = -67;
export const WEAK_RSSI = -75;

export function signalLevel(rssi: number): SignalLevel {
  if (rssi >= EXCELLENT_RSSI) return 'otimo';
  if (rssi >= GOOD_RSSI) return 'bom';
  if (rssi >= WEAK_RSSI) return 'fraco';
  return 'ruim';
}

export function detectDrops(samples: SignalSample[]): SignalDrop[] {
  const drops: SignalDrop[] = [];
  let current: SignalDrop | null = null;
  for (const { t, rssi } of samples) {
    if (rssi !== null && rssi >= WEAK_RSSI) {
      current = null;
    } else if (current) {
      current.end = t;
    } else {
      current = { start: t, end: t };
      drops.push(current);
    }
  }
  return drops;
}
