import type { Connection } from '@/types';

import { score } from './score';

const conn: Connection = {
  ssid: 'Casa',
  bssid: 'aa',
  rssi: -50,
  frequency: 5180,
  txMbps: 400,
  rxMbps: 400,
  standard: 6,
  security: 'wpa2',
  ip: null,
  prefixLength: null,
  gateway: null,
  dnsServers: [],
  timestamp: 0,
};

test('nota e dicas', () => {
  expect(score({ conn, networks: [] })).toEqual({ value: 100, tips: [] });
  const bad = score({ conn: { ...conn, rssi: -85, security: 'open' }, networks: [] });
  expect(bad.value).toBe(30);
  expect(bad.tips.map((t) => t.id)).toEqual(['sinal', 'seguranca']);
});
