import Wifi from '@wifi';
import { useCallback, useEffect, useRef, useState } from 'react';

import { tracar, type Salto } from '../lib/rota';

export interface Rota {
  host: string;
  ip: string;
  saltos: Salto[];
}

export function useRota() {
  const [rota, setRota] = useState<Rota | null>(null);
  const [tracando, setTracando] = useState(false);
  const [erro, setErro] = useState<'endereco' | 'falha' | null>(null);
  const rodada = useRef(0);

  const parar = useCallback(() => {
    rodada.current++;
    setTracando(false);
  }, []);

  useEffect(() => () => void rodada.current++, []);

  const iniciar = useCallback(async (host: string) => {
    const minha = ++rodada.current;
    const vale = () => rodada.current === minha;
    setTracando(true);
    setErro(null);
    setRota(null);
    try {
      const ip = await Wifi.resolve(host);
      if (!vale()) return;
      if (!ip) {
        setErro('endereco');
        return;
      }
      setRota({ host, ip, saltos: [] });
      await tracar(
        (ttl) => Wifi.traceHop(ip, ttl, 1000),
        (saltos) => setRota({ host, ip, saltos }),
        vale,
      );
    } catch {
      if (vale()) setErro('falha');
    } finally {
      if (vale()) setTracando(false);
    }
  }, []);

  return { rota, tracando, erro, iniciar, parar };
}
