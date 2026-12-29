import type { SpeedField } from './speed';
import type { SpeedTest } from '../types';

const present = (tests: SpeedTest[], field: SpeedField) =>
  tests.map((test) => test[field]).filter((value) => value !== null);

export function highest(tests: SpeedTest[], fields: SpeedField[]): number {
  return Math.max(1, ...fields.flatMap((field) => present(tests, field)));
}

export function average(tests: SpeedTest[], field: SpeedField): number | null {
  const values = present(tests, field);
  if (!values.length) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}
