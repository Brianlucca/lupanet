import type { Amostra } from '@/features/servicos/lib/status';

import { MAX_SERVICE_SAMPLES } from './limits';
import { read, remove, update } from './store';

const AMOSTRAS = 'lupanet:services';
const OCULTOS = 'lupanet:services-hidden';

export type HistoricoServicos = Record<string, Amostra[]>;

export function getServiceHistory(): Promise<HistoricoServicos> {
  return read<HistoricoServicos>(AMOSTRAS, {});
}

export async function addServiceSamples(novas: Record<string, Amostra>): Promise<void> {
  await update<HistoricoServicos>(AMOSTRAS, {}, (atual) => {
    const proximo = { ...atual };
    for (const [id, amostra] of Object.entries(novas)) {
      proximo[id] = [...(atual[id] ?? []), amostra].slice(-MAX_SERVICE_SAMPLES);
    }
    return proximo;
  });
}

export function clearServiceHistory(id: string): Promise<HistoricoServicos> {
  return update<HistoricoServicos>(AMOSTRAS, {}, (atual) =>
    Object.fromEntries(Object.entries(atual).filter(([chave]) => chave !== id)),
  );
}

export function getHiddenServices(): Promise<string[]> {
  return read<string[]>(OCULTOS, []);
}

export function toggleHiddenService(id: string): Promise<string[]> {
  return update<string[]>(OCULTOS, [], (ocultos) =>
    ocultos.includes(id) ? ocultos.filter((o) => o !== id) : [...ocultos, id],
  );
}

export function showAllServices(): Promise<void> {
  return remove(OCULTOS);
}
