import { verifiedIssues } from '@/lib/security';
import type { Connection, Network } from '@/types';

import { reportHtml } from './report';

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

const network = (over: Partial<Network>): Network => ({
  ssid: 'Vizinho',
  bssid: 'bb',
  rssi: -50,
  frequency: 2412,
  centerFrequency: 2412,
  widthMhz: 20,
  security: 'wpa2',
  wps: false,
  standard: 4,
  ...over,
});

test('relatório escapa dados do usuário', () => {
  const html = reportHtml({
    generatedAt: 0,
    conn: { ...conn, ssid: '<script>' },
    score: null,
    securityIssues: [],
    rooms: [],
    history: [],
    speedTests: [],
  });
  expect(html).toContain('&lt;script&gt;');
  expect(html).not.toContain('<script>');
});

test('segurança sem verificação não vira resultado limpo', () => {
  const own = [network({ bssid: 'aa', ssid: 'Casa' })];
  expect(verifiedIssues(conn, own)).toEqual([]);
  expect(verifiedIssues(conn, [])).toBeNull();
  expect(verifiedIssues({ ...conn, security: 'unknown' }, own)).toBeNull();
  const data = { generatedAt: 0, conn, score: null, securityIssues: null, rooms: [], history: [], speedTests: [] };
  expect(reportHtml(data)).toContain('Segurança não verificada.');
  expect(reportHtml(data)).not.toContain('Nenhum problema');
});
