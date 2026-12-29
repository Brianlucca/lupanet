import type { Comparison, SignalSample } from '../types';

const NO_SIGNAL_RSSI = -100;
const MIN_DIFFERENCE_DB = 3;

export const averageRssi = (samples: SignalSample[]) =>
  samples.reduce((sum, s) => sum + (s.rssi ?? NO_SIGNAL_RSSI), 0) / samples.length;

export function compareSamples(before: SignalSample[], after: SignalSample[]): Comparison {
  if (!before.length || !after.length) return { deltaDb: 0, verdict: 'igual' };
  const deltaDb = Math.round(averageRssi(after) - averageRssi(before));
  if (deltaDb >= MIN_DIFFERENCE_DB) return { deltaDb, verdict: 'melhor' };
  return { deltaDb, verdict: deltaDb <= -MIN_DIFFERENCE_DB ? 'pior' : 'igual' };
}
