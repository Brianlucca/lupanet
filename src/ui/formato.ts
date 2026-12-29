import type { Security } from '@/types';

export const nomeSeguranca: Record<Security, string> = {
  open: 'Aberta',
  owe: 'Aberta com criptografia',
  wep: 'WEP',
  wpa: 'WPA',
  wpa2: 'WPA2',
  wpa3: 'WPA3',
  unknown: 'Desconhecida',
};

export function nomeRede(ssid: string | null | undefined): string {
  return ssid || 'Rede sem nome';
}

export function milissegundos(valor: number | null): string {
  return valor === null ? 'sem resposta' : `${Math.round(valor)} ms`;
}

export function dataHora(timestamp: number): string {
  return new Date(timestamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function horaMinuto(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function redesVizinhas(n: number): string {
  if (n === 0) return 'nenhuma rede vizinha';
  return n === 1 ? '1 rede vizinha' : `${n} redes vizinhas`;
}

export function contarRedes(n: number): string {
  return n === 1 ? '1 rede' : `${n} redes`;
}
