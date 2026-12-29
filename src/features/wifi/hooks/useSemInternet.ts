import Wifi from '@wifi';
import { useEffect, useState } from 'react';

const INTERVALO = 30000;

export function useSemInternet(rede: string | null, ativo: boolean) {
  const [resultado, setResultado] = useState<{ rede: string; semInternet: boolean } | null>(null);
  useEffect(() => {
    if (!rede || !ativo) return;
    let vivo = true;
    const testar = () =>
      Wifi.ping('1.1.1.1', 2, 1500)
        .then((r) => vivo && setResultado({ rede, semInternet: r.samplesMs.every((ms) => ms === null) }))
        .catch(() => {});
    testar();
    const timer = setInterval(testar, INTERVALO);
    return () => {
      vivo = false;
      clearInterval(timer);
    };
  }, [rede, ativo]);
  return resultado?.rede === rede && resultado.semInternet;
}
