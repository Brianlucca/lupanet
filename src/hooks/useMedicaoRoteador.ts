import { useEffect, useMemo, useRef, useState } from 'react';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { clearRouterTest, saveRouterSamples } from '@/storage/router';
import type { RouterSlot, SignalSample } from '@/types';

export const AMOSTRAS = 20;

async function gravar(slot: RouterSlot, amostras: SignalSample[]) {
  if (slot === 'before') await clearRouterTest();
  await saveRouterSamples(slot, amostras);
}

export function useMedicaoRoteador(aoTerminar: () => void) {
  const { amostras } = useWifi();
  const [medicao, setMedicao] = useState<{ slot: RouterSlot; inicio: number } | null>(null);
  const coletadas = useMemo(() => (medicao ? amostras.filter((a) => a.t > medicao.inicio) : []), [amostras, medicao]);

  const gravando = useRef(false);
  const [semSinal, setSemSinal] = useState(false);

  useEffect(() => {
    if (!medicao || gravando.current || coletadas.length < AMOSTRAS) return;
    gravando.current = true;
    const vazia = coletadas.every((a) => a.rssi === null);
    (vazia ? Promise.resolve() : gravar(medicao.slot, coletadas))
      .then(() => setSemSinal(vazia))
      .catch(() => {})
      .finally(() => {
        gravando.current = false;
        setMedicao(null);
        aoTerminar();
      });
  }, [medicao, coletadas, aoTerminar]);

  return {
    medindo: medicao?.slot ?? null,
    progresso: Math.min(coletadas.length, AMOSTRAS),
    semSinal,
    medir: (slot: RouterSlot) => {
      setSemSinal(false);
      setMedicao({ slot, inicio: Date.now() });
    },
    cancelar: () => setMedicao(null),
  };
}
