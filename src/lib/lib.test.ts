import type { Connection, Network, WifiStatus } from '../types';
import { bandOf, bestBand, bestChannel, channelLoad, channelOf } from './channels';
import { compareSamples } from './compare';
import { pingStats, pingVerdict } from './ping';
import { reportHtml } from './report';
import { score } from './score';
import { securityIssues, verifiedIssues } from './security';
import { detectDrops, signalLevel } from './signal';
import { canHandle } from './usage';
import { qrProtection, wifiQrPayload } from './wifiQr';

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

const status: WifiStatus = {
  wifiEnabled: true,
  locationEnabled: true,
  hasFineLocation: true,
  supports5GHz: true,
  supports6GHz: false,
};

test('faixas de sinal', () => {
  expect([-55, -56, -68, -76].map(signalLevel)).toEqual(['otimo', 'bom', 'fraco', 'ruim']);
});

test('quedas agrupam amostras ruins e nulas', () => {
  const samples = [-50, -80, null, -50, null].map((rssi, t) => ({ t, rssi }));
  expect(detectDrops(samples)).toEqual([
    { start: 1, end: 2 },
    { start: 4, end: 4 },
  ]);
});

test('banda e canal', () => {
  expect([2437, 5180, 5955].map(bandOf)).toEqual(['2.4', '5', '6']);
  expect([2437, 2484, 5180, 5955].map(channelOf)).toEqual([6, 14, 36, 1]);
});

test('carga de canal ignora a própria rede e outras bandas', () => {
  const networks = [network({}), network({ bssid: 'aa' }), network({ frequency: 5180, centerFrequency: 5180 })];
  const [first] = channelLoad(networks, '2.4', 'aa');
  expect(first).toEqual({ channel: 1, load: 0.75, count: 1 });
  expect(bestChannel(networks, '2.4', 'aa')).toBe(6);
  expect(bestChannel([], '2.4')).toBeNull();
});

test('melhor banda', () => {
  expect(bestBand([], conn, status).band).toBe('5');
  const both = [network({ ssid: 'Casa', rssi: -55 })];
  expect(bestBand(both, { ...conn, rssi: -80 }, status).band).toBe('2.4');
  expect(bestBand([network({})], null, status).band).toBe('5');
});

test('estatísticas de ping', () => {
  expect(pingStats({ host: 'x', method: 'icmp', samplesMs: [10, 20, null, 14] })).toEqual({
    avg: 14.7,
    jitter: 8,
    lossPct: 25,
  });
  expect(pingStats({ host: 'x', method: 'icmp', samplesMs: [null] }).avg).toBeNull();
});

test('o que a conexão aguenta', () => {
  const good = canHandle({ avg: 20, jitter: 2, lossPct: 0 }, conn);
  expect(good.map((v) => v.verdict)).toEqual(['sim', 'sim', 'sim']);
  const slow = canHandle({ avg: 80, jitter: 2, lossPct: 0 }, conn);
  expect(slow[1]).toEqual({ use: 'jogo', verdict: 'talvez', reason: 'Atenção: ping alto.' });
  expect(canHandle({ avg: null, jitter: null, lossPct: 100 }, conn)[0].verdict).toBe('nao');
});

test('internet lenta no teste de velocidade derruba o veredito', () => {
  const stats = { avg: 20, jitter: 2, lossPct: 0 };
  const speed = { download: 12, upload: 1.5, ping: 20, bufferbloat: null };
  expect(canHandle(stats, conn, speed).map((v) => v.verdict)).toEqual(['nao', 'talvez', 'nao']);
  expect(canHandle(stats, conn)[0].reason).toContain('não foi testada');
});

test('veredito do ping em palavras', () => {
  expect(pingVerdict({ avg: 20, jitter: 2, lossPct: 0 }).level).toBe('bom');
  expect(pingVerdict({ avg: 120, jitter: 2, lossPct: 0 }).level).toBe('fraco');
  expect(pingVerdict({ avg: 20, jitter: 2, lossPct: 10 }).level).toBe('ruim');
  expect(pingVerdict({ avg: null, jitter: null, lossPct: 100 }).level).toBe('ruim');
});

test('proteção do QR segue a rede atual', () => {
  expect(['open', 'owe', 'wep', 'wpa3', undefined].map((s) => qrProtection(s as Parameters<typeof qrProtection>[0]))).toEqual([
    'open',
    'open',
    'wep',
    'wpa2',
    'wpa2',
  ]);
});

test('nota e dicas', () => {
  expect(score({ conn, networks: [] })).toEqual({ value: 100, tips: [] });
  const bad = score({ conn: { ...conn, rssi: -85, security: 'open' }, networks: [] });
  expect(bad.value).toBe(30);
  expect(bad.tips.map((t) => t.id)).toEqual(['sinal', 'seguranca']);
});

test('problemas de segurança', () => {
  expect(securityIssues(conn, [])).toEqual([]);
  const networks = [network({ bssid: 'aa', wps: true }), network({ ssid: 'Casa', security: 'open' })];
  expect(securityIssues(conn, networks)).toHaveLength(2);
});

test('antes e depois', () => {
  const at = (rssi: number) => [{ t: 0, rssi }];
  expect(compareSamples(at(-70), at(-60))).toEqual({ deltaDb: 10, verdict: 'melhor' });
  expect(compareSamples(at(-60), at(-61)).verdict).toBe('igual');
  expect(compareSamples([], at(-61)).verdict).toBe('igual');
});

test('QR do Wi-Fi escapa caracteres', () => {
  expect(wifiQrPayload('a;b', 'c:d', 'wpa2')).toBe('WIFI:T:WPA;S:a\\;b;P:c\\:d;;');
  expect(wifiQrPayload('livre', '', 'open')).toBe('WIFI:T:nopass;S:livre;;');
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
