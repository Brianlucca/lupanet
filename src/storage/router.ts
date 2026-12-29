import type { RouterSlot, RouterTest, SignalSample } from '../types';
import { MAX_ROUTER_SAMPLES } from './limits';
import { read, remove, update } from './store';

const KEY = 'lupanet:router';
const EMPTY: RouterTest = { before: null, after: null };

export function getRouterTest(): Promise<RouterTest> {
  return read(KEY, EMPTY);
}

export function saveRouterSamples(slot: RouterSlot, samples: SignalSample[]): Promise<RouterTest> {
  return update(KEY, EMPTY, (test) => ({ ...test, [slot]: samples.slice(-MAX_ROUTER_SAMPLES) }));
}

export function clearRouterTest(): Promise<void> {
  return remove(KEY);
}
