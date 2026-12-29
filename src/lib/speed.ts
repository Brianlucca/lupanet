import { fieldsFromText } from './speedText';

export interface SpeedValues {
  download: number;
  upload: number;
  ping: number;
  bufferbloat: number | null;
}

export type SpeedField = keyof SpeedValues;

export type SpeedDraft = Record<SpeedField, string>;

export const NAME_MAX = 40;

export const cleanName = (name: string) => name.trim().slice(0, NAME_MAX);

export const SPEED_LIMITS: Record<SpeedField, { max: number; unit: 'Mbps' | 'ms' }> = {
  download: { max: 10000, unit: 'Mbps' },
  upload: { max: 10000, unit: 'Mbps' },
  ping: { max: 5000, unit: 'ms' },
  bufferbloat: { max: 10000, unit: 'ms' },
};

export const SPEED_FIELDS = Object.keys(SPEED_LIMITS) as SpeedField[];

export const emptyDraft: SpeedDraft = { download: '', upload: '', ping: '', bufferbloat: '' };

const FACTORS: Record<string, { unit: 'Mbps' | 'ms'; factor: number }> = {
  kbps: { unit: 'Mbps', factor: 0.001 },
  mbps: { unit: 'Mbps', factor: 1 },
  gbps: { unit: 'Mbps', factor: 1000 },
  ms: { unit: 'ms', factor: 1 },
};

const inRange = (field: SpeedField, value: number) =>
  Number.isFinite(value) && value >= 0 && value <= SPEED_LIMITS[field].max;

export function parseTyped(field: SpeedField, text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const value = Number(clean);
  return inRange(field, value) ? value : null;
}

function parsePageText(field: SpeedField, text: unknown): number | null {
  if (typeof text !== 'string' || text.length > 30) return null;
  const match = /^\+?(\d+(?:[.,]\d+)?)\s*([a-z]+)\+?$/i.exec(text.trim());
  if (!match) return null;
  const scale = FACTORS[match[2].toLowerCase()];
  if (scale?.unit !== SPEED_LIMITS[field].unit) return null;
  if (/mbps|gbps/i.test(match[2]) && /[.,]\d{3}$/.test(match[1])) return null;
  const value = Math.round(Number(match[1].replace(',', '.')) * scale.factor * 100) / 100;
  return inRange(field, value) ? value : null;
}

export const formatNumber = (value: number) => String(value).replace('.', ',');

export interface SpeedReading {
  draft: SpeedDraft;
  running: boolean;
}

function parseData(message: string): Record<string, unknown> {
  try {
    const data: unknown = JSON.parse(message);
    return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function bloatFromLoaded(loaded: unknown, ping: number | undefined): number | undefined {
  if (!Array.isArray(loaded) || ping === undefined) return undefined;
  const values = loaded.map((text) => parsePageText('ping', text)).filter((value) => value !== null);
  if (!values.length) return undefined;
  return Math.max(0, Math.round((Math.max(...values) - ping) * 100) / 100);
}

export function readingFromMessage(message: string): SpeedReading {
  const data = parseData(message);
  const visible: Partial<Record<string, string>> = typeof data.texto === 'string' ? fieldsFromText(data.texto) : {};
  const read: Partial<Record<SpeedField, number>> = {};
  for (const field of SPEED_FIELDS) {
    const value = parsePageText(field, data[field] === undefined ? visible[field] : data[field]);
    if (value !== null) read[field] = value;
  }
  read.bufferbloat ??= bloatFromLoaded(data.carregada, read.ping);
  const draft = { ...emptyDraft };
  for (const field of SPEED_FIELDS) {
    const value = read[field];
    if (value !== undefined) draft[field] = formatNumber(value);
  }
  return { draft, running: data.andamento === true };
}

export function valuesFromDraft(draft: SpeedDraft): SpeedValues | null {
  const download = parseTyped('download', draft.download);
  const upload = parseTyped('upload', draft.upload);
  const ping = parseTyped('ping', draft.ping);
  const bufferbloat = parseTyped('bufferbloat', draft.bufferbloat);
  if (download === null || upload === null || ping === null) return null;
  if (bufferbloat === null && draft.bufferbloat.trim()) return null;
  return { download, upload, ping, bufferbloat };
}

export function speedSummary(test: SpeedValues): string {
  const parts = [
    `↓ ${formatNumber(test.download)} Mbps`,
    `↑ ${formatNumber(test.upload)} Mbps`,
    `ping ${formatNumber(test.ping)} ms`,
  ];
  if (test.bufferbloat !== null) parts.push(`bufferbloat +${formatNumber(test.bufferbloat)} ms`);
  return parts.join(', ');
}
