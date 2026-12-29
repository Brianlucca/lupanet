import Wifi from '@wifi';
import { useCallback, useState } from 'react';

import { pingStats } from '@/lib/ping';
import type { PingResult, PingStats } from '@/types';

export const HOST_INTERNET = '1.1.1.1';

export function usePing() {
  const [medindo, setMedindo] = useState(false);
  const [erro, setErro] = useState(false);
  const [medida, setMedida] = useState<{ resultado: PingResult; stats: PingStats } | null>(null);

  const medir = useCallback(async (host: string) => {
    setMedindo(true);
    setErro(false);
    setMedida(null);
    try {
      const resultado = await Wifi.ping(host, 10, 1000);
      const nova = { resultado, stats: pingStats(resultado) };
      setMedida(nova);
      return nova.stats;
    } catch {
      setErro(true);
      return null;
    } finally {
      setMedindo(false);
    }
  }, []);

  return { medindo, erro, medida, medir };
}
