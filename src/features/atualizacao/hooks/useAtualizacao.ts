import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Directory, File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import { fromGithub, isNewer, percent, releaseUrl, type Update } from '@/features/atualizacao/lib/version';

export type { Update };

export type Install =
  | { status: 'idle' | 'ready' | 'failed' }
  | { status: 'downloading'; percent: number | null };

export type Check = 'found' | 'current' | 'failed';

const TIMEOUT_MS = 60_000;
export const RECHECK_MS = 5 * 60_000;
const LATEST_RELEASE = 'https://api.github.com/repos/Brianlucca/lupanet/releases/latest';
const APK_TYPE = 'application/vnd.android.package-archive';
const GRANT_READ = 1;

let install: Install = { status: 'idle' };
let apk: { version: string; file: File } | null = null;
let found: Update | null = null;
let checkedAt: number | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function publish(next: Install): void {
  install = next;
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function currentInstall(): Install {
  return install;
}

export function currentUpdate(): Update | null {
  return found;
}

export function canUpdate(): boolean {
  return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
}

async function latestRelease(): Promise<Update | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(LATEST_RELEASE, { signal: controller.signal });
    return response.ok ? fromGithub(await response.json()) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function downloads(): Directory {
  return new Directory(Paths.cache, 'updates');
}

function clearDownloads(): void {
  if (Platform.OS !== 'android') return;
  try {
    const folder = downloads();
    if (folder.exists) folder.delete();
    apk = null;
  } catch {
    return;
  }
}

export async function checkUpdate(): Promise<Check> {
  const version = Constants.expoConfig?.version;
  const release = version ? await latestRelease() : null;
  if (!version || !release) return 'failed';
  found = isNewer(release.version, version) ? release : null;
  if (!found && install.status !== 'downloading') clearDownloads();
  notify();
  return found ? 'found' : 'current';
}

export async function refreshUpdate(now = Date.now()): Promise<void> {
  if (!canUpdate() || (checkedAt !== null && now - checkedAt < RECHECK_MS)) return;
  checkedAt = now;
  await checkUpdate();
}

export function useInstall(): Install {
  return useSyncExternalStore(subscribe, currentInstall);
}

export function useUpdate(): Update | null {
  useEffect(() => {
    refreshUpdate();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshUpdate();
    });
    return () => subscription.remove();
  }, []);
  return useSyncExternalStore(subscribe, currentUpdate);
}

export async function openInBrowser(update: Update): Promise<void> {
  const url = releaseUrl(update.url);
  if (url) await Linking.openURL(url);
}

async function download(url: string, version: string): Promise<File> {
  clearDownloads();
  const folder = downloads();
  folder.create({ intermediates: true, idempotent: true });
  const target = new File(folder, `lupanet-${version}.apk`);
  let shown: number | null = null;
  const task = File.createDownloadTask(url, target, {
    onProgress: ({ bytesWritten, totalBytes }) => {
      const next = percent(bytesWritten, totalBytes);
      if (next === shown) return;
      shown = next;
      publish({ status: 'downloading', percent: next });
    },
  });
  const file = await task.downloadAsync();
  if (!file) throw new Error('download');
  return file;
}

async function openInstaller(file: File): Promise<void> {
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: file.contentUri,
    flags: GRANT_READ,
    type: APK_TYPE,
  });
}

export async function installUpdate(update: Update): Promise<void> {
  if (Platform.OS !== 'android') return openInBrowser(update);
  const url = releaseUrl(update.url);
  if (!url || install.status === 'downloading') return;
  try {
    if (apk?.version !== update.version || !apk.file.exists) {
      publish({ status: 'downloading', percent: null });
      apk = { version: update.version, file: await download(url, update.version) };
    }
    publish({ status: 'ready' });
    if (AppState.currentState === 'active') await openInstaller(apk.file);
  } catch {
    clearDownloads();
    publish({ status: 'failed' });
  }
}
