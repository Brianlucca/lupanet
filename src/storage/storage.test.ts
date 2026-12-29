import AsyncStorage from '@react-native-async-storage/async-storage';

import { addHistory, clearHistory, listHistory } from './history';
import { MAX_HISTORY, MAX_ROUTER_SAMPLES } from './limits';
import { listRooms, removeRoom, saveRoom } from './rooms';
import { getRouterTest, saveRouterSamples } from './router';
import { addSpeedTest, listSpeedTests, removeSpeedTest, renameSpeedTest } from './speed';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const entry = { timestamp: 0, ssid: 'Casa', rssi: -50, frequency: 5180, score: null, stats: null };
const room = { name: 'Sala', timestamp: 0, ssid: 'Casa', rssi: -50, frequency: 5180, stats: null };

beforeEach(() => AsyncStorage.clear());

test('histórico respeita o teto e pode ser limpo', async () => {
  await AsyncStorage.setItem('lupanet:history', JSON.stringify(Array(MAX_HISTORY).fill(entry)));
  const saved = await addHistory(entry);
  const all = await listHistory();
  expect(all).toHaveLength(MAX_HISTORY);
  expect(all[0]).toEqual(saved);
  await clearHistory();
  expect(await listHistory()).toEqual([]);
});

test('gravações simultâneas não se perdem', async () => {
  await Promise.all([addHistory(entry), addHistory(entry)]);
  expect(await listHistory()).toHaveLength(2);
});

test('salvar o mesmo cômodo atualiza o registro', async () => {
  const first = await saveRoom(room);
  const second = await saveRoom({ ...room, name: 'sala ', rssi: -60 });
  expect(second.id).toBe(first.id);
  expect(await listRooms()).toEqual([second]);
  await removeRoom(first.id);
  expect(await listRooms()).toEqual([]);
});

test('amostras do roteador respeitam o teto', async () => {
  const samples = Array.from({ length: MAX_ROUTER_SAMPLES + 5 }, (_, t) => ({ t, rssi: -50 }));
  await saveRouterSamples('before', samples);
  const test = await getRouterTest();
  expect(test.before).toHaveLength(MAX_ROUTER_SAMPLES);
  expect(test.after).toBeNull();
});

test('dado corrompido volta ao padrão', async () => {
  await AsyncStorage.setItem('lupanet:rooms', '{');
  expect(await listRooms()).toEqual([]);
});

test('teste de velocidade é salvo e apagado', async () => {
  const data = { timestamp: 0, site: 'Fast.com', ssid: null, download: 100, upload: 50, ping: 7, bufferbloat: null };
  const saved = await addSpeedTest(data);
  expect(await listSpeedTests()).toEqual([saved]);
  await removeSpeedTest(saved.id);
  expect(await listSpeedTests()).toEqual([]);
});

test('nomeia um teste de velocidade depois de salvo', async () => {
  const saved = await addSpeedTest({ download: 1, upload: 1, ping: 1, bufferbloat: null, site: 'Fast.com', ssid: null, timestamp: 1 });
  await renameSpeedTest(saved.id, '  Casa da Ana  ');
  expect((await listSpeedTests())[0].name).toBe('Casa da Ana');
  await removeSpeedTest(saved.id);
});
