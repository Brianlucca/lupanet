import type { PingResult, PingStats } from '../types';

const average = (values: number[]) =>
  values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null;

export interface PingVerdict {
  level: 'bom' | 'fraco' | 'ruim';
  phrase: string;
}

export function pingVerdict({ avg, jitter, lossPct }: PingStats): PingVerdict {
  if (avg === null) return { level: 'ruim', phrase: 'Nada respondeu. A conexão pode estar sem internet.' };
  if (lossPct >= 5 || avg > 200) {
    return { level: 'ruim', phrase: 'Resposta muito demorada ou com perdas: chamadas e jogos vão falhar.' };
  }
  if (lossPct > 1 || avg > 100 || (jitter ?? 0) > 30) {
    return { level: 'fraco', phrase: 'Dá para navegar, mas chamadas e jogos podem travar.' };
  }
  return { level: 'bom', phrase: 'Resposta rápida e estável, boa para chamadas e jogos.' };
}

export function pingStats({ samplesMs }: PingResult): PingStats {
  const replies = samplesMs.filter((ms): ms is number => ms !== null);
  const variations = replies.slice(1).map((ms, i) => Math.abs(ms - replies[i]));
  const total = samplesMs.length;
  return {
    avg: average(replies),
    jitter: average(variations),
    lossPct: total ? Math.round(((total - replies.length) / total) * 100) : 100,
  };
}
