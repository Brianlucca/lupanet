import { signalLevel } from '@/lib/signal';
import type { SignalLevel } from '@/types';

import type { NomeIcone } from './Icone';

export type Tom = 'bom' | 'medio' | 'ruim';

export interface Qualidade {
  palavra: string;
  tom: Tom;
}

const niveis: Record<SignalLevel, Qualidade> = {
  otimo: { palavra: 'Ótimo', tom: 'bom' },
  bom: { palavra: 'Bom', tom: 'bom' },
  fraco: { palavra: 'Fraco', tom: 'medio' },
  ruim: { palavra: 'Ruim', tom: 'ruim' },
};

export const textoTom: Record<Tom, string> = { bom: 'text-bom', medio: 'text-medio', ruim: 'text-ruim' };
export const fundoTom: Record<Tom, string> = { bom: 'bg-bom', medio: 'bg-medio', ruim: 'bg-ruim' };

export function qualidadeSinal(rssi: number): Qualidade {
  return niveis[signalLevel(rssi)];
}

export function qualidadeNota(nota: number): Qualidade {
  if (nota >= 80) return niveis.otimo;
  if (nota >= 60) return niveis.bom;
  if (nota >= 40) return niveis.fraco;
  return niveis.ruim;
}

const iconesSinal: Record<SignalLevel, NomeIcone> = {
  otimo: 'wifi-strength-4',
  bom: 'wifi-strength-3',
  fraco: 'wifi-strength-2',
  ruim: 'wifi-strength-1',
};

export function iconeSinal(rssi: number): NomeIcone {
  return iconesSinal[signalLevel(rssi)];
}
