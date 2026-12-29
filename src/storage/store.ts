import AsyncStorage from '@react-native-async-storage/async-storage';

let queue: Promise<unknown> = Promise.resolve();

export async function read<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}

export function update<T>(key: string, fallback: T, change: (current: T) => T): Promise<T> {
  return enqueue(async () => {
    const next = change(await read(key, fallback));
    await AsyncStorage.setItem(key, JSON.stringify(next));
    return next;
  });
}

export function remove(key: string): Promise<void> {
  return enqueue(() => AsyncStorage.removeItem(key));
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
