import type { SpeedValues } from '@/features/velocidade/lib/speed';

import type { Connection, PingStats, UseCase, UseVerdict, Verdict } from '../types';

type Metric = 'rssi' | 'mbps' | 'down' | 'up' | 'avg' | 'jitter' | 'lossPct';
type Limits = Partial<Record<Metric, [sim: number, talvez: number]>>;

const LIMITS: Record<UseCase, Limits> = {
  '4k': { rssi: [-67, -75], mbps: [100, 40], down: [25, 15], lossPct: [1, 3] },
  jogo: { rssi: [-67, -75], down: [10, 3], up: [3, 1], avg: [40, 100], jitter: [10, 30], lossPct: [1, 3] },
  video: { rssi: [-70, -78], mbps: [20, 8], down: [10, 4], up: [5, 2], avg: [100, 200], jitter: [30, 60], lossPct: [2, 5] },
};

const HIGHER_IS_BETTER: Metric[] = ['rssi', 'mbps', 'down', 'up'];

const PROBLEM: Record<Metric, string> = {
  rssi: 'sinal fraco',
  mbps: 'velocidade do link Wi-Fi baixa',
  down: 'internet lenta para baixar',
  up: 'internet lenta para enviar',
  avg: 'ping alto',
  jitter: 'ping instável',
  lossPct: 'perda de pacotes',
};

function grade(metric: Metric, value: number, [sim, talvez]: [number, number]): Verdict {
  const sign = HIGHER_IS_BETTER.includes(metric) ? 1 : -1;
  if (value * sign >= sim * sign) return 'sim';
  return value * sign >= talvez * sign ? 'talvez' : 'nao';
}

function judge(use: UseCase, values: Record<Metric, number | null>): UseVerdict {
  const grades = (Object.keys(LIMITS[use]) as Metric[]).flatMap((metric) => {
    const value = values[metric];
    return value === null ? [] : [{ metric, verdict: grade(metric, value, LIMITS[use][metric]!) }];
  });
  const verdict = (['nao', 'talvez'] as const).find((v) => grades.some((g) => g.verdict === v)) ?? 'sim';
  const problems = grades.filter((g) => g.verdict === verdict).map((g) => PROBLEM[g.metric]);
  const ok =
    values.down === null
      ? 'O Wi-Fi e o ping estão bons, mas a velocidade da internet não foi testada.'
      : 'Pelo Wi-Fi, ping e teste de velocidade, deve funcionar bem.';
  const reason = verdict === 'sim' ? ok : `Atenção: ${problems.join(', ')}.`;
  return { use, verdict, reason };
}

export function canHandle(stats: PingStats, conn: Connection, speed?: SpeedValues): UseVerdict[] {
  const uses: UseCase[] = ['4k', 'jogo', 'video'];
  if (stats.avg === null) {
    return uses.map((use) => ({ use, verdict: 'nao', reason: 'O teste de ping não teve resposta.' }));
  }
  const values = { ...stats, rssi: conn.rssi, mbps: conn.rxMbps ?? conn.txMbps, down: speed?.download ?? null, up: speed?.upload ?? null };
  return uses.map((use) => judge(use, values));
}
