import { bandOf, loadAt } from '@/lib/channels';
import { hasWps } from '@/lib/security';
import { EXCELLENT_RSSI, GOOD_RSSI } from '@/lib/signal';
import type { Connection, Network, PingStats, Score, ScoreInput, Tip } from '@/types';

type Penalty = { points: number; tip?: Tip };

function signalPenalty({ rssi }: Connection): Penalty {
  const points = Math.min(45, Math.max(0, (EXCELLENT_RSSI - rssi) * 1.5));
  if (rssi >= GOOD_RSSI) return { points };
  return {
    points,
    tip: {
      id: 'sinal',
      problem: 'O sinal está fraco neste ponto.',
      action: 'Chegue mais perto do roteador ou teste outro lugar para ele.',
      screen: 'roteador',
    },
  };
}

function channelPenalty(conn: Connection, networks: Network[]): Penalty {
  const { load } = loadAt(networks, conn.frequency, conn.bssid ?? undefined);
  const points = Math.min(20, load * 6);
  if (load < 1.5) return { points };
  const crowded = bandOf(conn.frequency) === '2.4' ? ' Se puder, use a rede de 5 GHz.' : '';
  return {
    points,
    tip: {
      id: 'canal',
      problem: 'Há redes vizinhas disputando o seu canal.',
      action: `Troque o canal nas configurações do roteador.${crowded}`,
      screen: 'canais',
    },
  };
}

function securityPenalty(conn: Connection, networks: Network[]): Penalty {
  const unsafe = { open: 25, wep: 25, wpa: 10 }[conn.security as 'open' | 'wep' | 'wpa'] ?? 0;
  const points = unsafe + (hasWps(conn, networks) ? 8 : 0);
  if (points === 0) return { points };
  return {
    points,
    tip: {
      id: 'seguranca',
      problem: 'A segurança da rede pode melhorar.',
      action: 'Use WPA2 ou WPA3 com senha e desligue o WPS.',
      screen: 'seguranca',
    },
  };
}

function pingPenalty(stats?: PingStats): Penalty {
  if (!stats) return { points: 0 };
  const slow = stats.avg !== null && stats.avg > 100;
  const unstable = stats.jitter !== null && stats.jitter > 30;
  const points = Math.min(30, stats.lossPct * 4) + (slow ? 10 : 0) + (unstable ? 5 : 0);
  if (stats.lossPct <= 1 && !slow && !unstable) return { points };
  return {
    points,
    tip: {
      id: 'ping',
      problem: 'A conexão está lenta, instável ou perdendo pacotes.',
      action: 'Reinicie o roteador e repita o teste. Se continuar, fale com o provedor.',
      screen: 'ping',
    },
  };
}

export function score({ conn, networks, stats }: ScoreInput): Score {
  const penalties = [
    signalPenalty(conn),
    channelPenalty(conn, networks),
    securityPenalty(conn, networks),
    pingPenalty(stats),
  ].sort((a, b) => b.points - a.points);
  const lost = penalties.reduce((sum, p) => sum + p.points, 0);
  return {
    value: Math.max(0, Math.round(100 - lost)),
    tips: penalties.flatMap((p) => p.tip ?? []),
  };
}
