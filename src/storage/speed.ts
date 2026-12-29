import { cleanName } from '@/features/velocidade/lib/speed';

import type { SpeedTest } from '../types';
import { MAX_SPEED_TESTS } from './limits';
import { createId, read, update } from './store';

const KEY = 'lupanet:speed';

export function listSpeedTests(): Promise<SpeedTest[]> {
  return read<SpeedTest[]>(KEY, []);
}

export async function addSpeedTest(test: Omit<SpeedTest, 'id'>): Promise<SpeedTest> {
  const saved = { ...test, id: createId() };
  await update<SpeedTest[]>(KEY, [], (tests) => [saved, ...tests].slice(0, MAX_SPEED_TESTS));
  return saved;
}

export async function removeSpeedTest(id: string): Promise<void> {
  await update<SpeedTest[]>(KEY, [], (tests) => tests.filter((test) => test.id !== id));
}

export async function renameSpeedTest(id: string, name: string): Promise<void> {
  await update<SpeedTest[]>(KEY, [], (tests) =>
    tests.map((test) => (test.id === id ? { ...test, name: cleanName(name) } : test)),
  );
}
