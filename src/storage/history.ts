import type { HistoryEntry } from '../types';
import { MAX_HISTORY } from './limits';
import { createId, read, remove, update } from './store';

const KEY = 'lupanet:history';

export function listHistory(): Promise<HistoryEntry[]> {
  return read<HistoryEntry[]>(KEY, []);
}

export async function addHistory(entry: Omit<HistoryEntry, 'id'>): Promise<HistoryEntry> {
  const saved = { ...entry, id: createId() };
  await update<HistoryEntry[]>(KEY, [], (entries) => [saved, ...entries].slice(0, MAX_HISTORY));
  return saved;
}

export function clearHistory(): Promise<void> {
  return remove(KEY);
}
