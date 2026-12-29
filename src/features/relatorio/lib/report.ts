import { formatNumber } from '@/features/velocidade/lib/speed';
import { BAND_LABEL, bandOf, channelOf } from '@/lib/channels';
import type { Connection, HistoryEntry, ReportData, Room, Score, SpeedTest } from '@/types';

const HISTORY_ROWS = 50;

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string | number) =>
  String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);

const pad = (n: number) => String(n).padStart(2, '0');

function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const section = (title: string, body: string) => `<h2>${title}</h2>${body}`;

const list = (items: string[], empty: string) =>
  items.length
    ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
    : `<p>${empty}</p>`;

function table(headers: string[], rows: (string | number)[][], empty: string): string {
  if (!rows.length) return `<p>${empty}</p>`;
  const head = headers.map((h) => `<th>${h}</th>`).join('');
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');
  return `<table><tr>${head}</tr>${body}</table>`;
}

function connectionRows(conn: Connection | null): string {
  if (!conn) return '<p>Sem conexão Wi-Fi no momento do relatório.</p>';
  const rows = [
    ['Rede', conn.ssid ?? 'Desconhecida'],
    ['Sinal', `${conn.rssi} dBm`],
    ['Banda e canal', `${BAND_LABEL[bandOf(conn.frequency)]}, canal ${channelOf(conn.frequency)}`],
  ];
  return table(['Item', 'Valor'], rows, '');
}

function scoreBlock(score: Score | null): string {
  if (!score) return '<p>Nota não calculada.</p>';
  const tips = score.tips.map((tip) => `${tip.problem} ${tip.action}`);
  return `<p><strong>${escapeHtml(score.value)} de 100</strong></p>${list(tips, 'Nenhuma dica no momento.')}`;
}

const securityBlock = (issues: string[] | null) =>
  issues ? list(issues, 'Nenhum problema encontrado.') : '<p>Segurança não verificada.</p>';

const roomRows = (rooms: Room[]) =>
  rooms.map((r) => [r.name, r.ssid ?? '-', `${r.rssi} dBm`, formatDate(r.timestamp)]);

const historyRows = (history: HistoryEntry[]) =>
  history
    .slice(0, HISTORY_ROWS)
    .map((h) => [formatDate(h.timestamp), h.ssid ?? '-', `${h.rssi} dBm`, h.score ?? '-']);

const SPEED_HEADERS = ['Data', 'Nome', 'Site', 'Rede', 'Download', 'Upload', 'Ping', 'Bufferbloat'];

const speedRows = (tests: SpeedTest[]) =>
  tests
    .slice(0, HISTORY_ROWS)
    .map((t) => [
      formatDate(t.timestamp),
      t.name || '-',
      t.site,
      t.ssid ?? '-',
      `${formatNumber(t.download)} Mbps`,
      `${formatNumber(t.upload)} Mbps`,
      `${formatNumber(t.ping)} ms`,
      t.bufferbloat === null ? '-' : `+${formatNumber(t.bufferbloat)} ms`,
    ]);

export function reportHtml(data: ReportData): string {
  const body = [
    '<h1>Relatório LupaNet</h1>',
    `<p>Gerado em ${formatDate(data.generatedAt)}</p>`,
    section('Conexão', connectionRows(data.conn)),
    section('Nota da rede', scoreBlock(data.score)),
    section('Segurança', securityBlock(data.securityIssues)),
    section(
      'Cômodos',
      table(['Cômodo', 'Rede', 'Sinal', 'Data'], roomRows(data.rooms), 'Nenhum cômodo salvo.'),
    ),
    section(
      'Testes de velocidade',
      table(SPEED_HEADERS, speedRows(data.speedTests), 'Nenhum teste salvo.'),
    ),
    section(
      'Histórico',
      table(['Data', 'Rede', 'Sinal', 'Nota'], historyRows(data.history), 'Sem registros.'),
    ),
  ].join('');
  const style =
    'body{font-family:sans-serif;color:#101724;margin:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #D9DFE8;padding:6px;text-align:left}';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${style}</style></head><body>${body}</body></html>`;
}
