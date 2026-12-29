import { checkUpdate, currentUpdate, RECHECK_MS, refreshUpdate } from './useAtualizacao';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { version: '1.0.0' } },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}));
jest.mock('expo-file-system', () => ({ Directory: class {}, File: class {}, Paths: {} }));
jest.mock('expo-intent-launcher', () => ({}));

const release = (version: string) => ({
  tag_name: `v${version}`,
  assets: [
    {
      name: 'lupanet.apk',
      browser_download_url: `https://github.com/Brianlucca/lupanet/releases/download/v${version}/lupanet.apk`,
    },
  ],
});

test('consulta de novo só depois do intervalo e não perde o aviso sem internet', async () => {
  let answer: unknown = release('1.0.0');
  const fetchMock = jest.fn(async () => {
    if (!answer) throw new Error('offline');
    return { ok: true, json: async () => answer };
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;

  await refreshUpdate(0);
  expect(currentUpdate()).toBeNull();

  answer = release('1.1.0');
  await refreshUpdate(RECHECK_MS - 1);
  expect(fetchMock).toHaveBeenCalledTimes(1);

  await Promise.all([refreshUpdate(RECHECK_MS), refreshUpdate(RECHECK_MS)]);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(currentUpdate()?.version).toBe('1.1.0');

  answer = undefined;
  await expect(checkUpdate()).resolves.toBe('failed');
  expect(currentUpdate()?.version).toBe('1.1.0');

  answer = release('1.0.0');
  await expect(checkUpdate()).resolves.toBe('current');
  expect(currentUpdate()).toBeNull();
});
