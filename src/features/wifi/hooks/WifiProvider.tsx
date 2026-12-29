import { createContext, use, useCallback, useState, type ReactNode } from 'react';
import { PermissionsAndroid } from 'react-native';

import type { PingStats } from '@/types';

import { useAppAtivo } from './useAppAtivo';
import { useSemInternet } from './useSemInternet';
import { useSinalAoVivo } from './useSinalAoVivo';

function useValorWifi() {
  const ativo = useAppAtivo();
  const leitura = useSinalAoVivo(ativo);
  const semInternet = useSemInternet(leitura.connection ? leitura.rede : null, ativo);
  const [negadaDeVez, setNegadaDeVez] = useState(false);
  const [ping, setPing] = useState<{ rede: string | null; stats: PingStats } | null>(null);

  const pedirPermissao = useCallback(async () => {
    const { ACCESS_FINE_LOCATION: fina, ACCESS_COARSE_LOCATION: aproximada } = PermissionsAndroid.PERMISSIONS;
    const respostas = await PermissionsAndroid.requestMultiple([fina, aproximada]);
    setNegadaDeVez(respostas[fina] === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN);
  }, []);

  const [feita, setFeita] = useState<{ rede: string | null; quando: number; stats: PingStats | null } | null>(null);

  const ultimoPing = ping && ping.rede === leitura.rede ? ping.stats : null;
  const guardarPing = useCallback((stats: PingStats) => setPing({ rede: leitura.rede, stats }), [leitura.rede]);

  const verificacao = feita && feita.rede === leitura.rede ? feita : null;
  const registrarVerificacao = useCallback(
    (stats: PingStats | null) => setFeita({ rede: leitura.rede, quando: Date.now(), stats }),
    [leitura.rede],
  );

  return {
    ...leitura,
    semInternet,
    negadaDeVez,
    pedirPermissao,
    ultimoPing,
    guardarPing,
    verificacao,
    registrarVerificacao,
  };
}

const Contexto = createContext<ReturnType<typeof useValorWifi> | null>(null);

export function WifiProvider({ children }: { children: ReactNode }) {
  return <Contexto value={useValorWifi()}>{children}</Contexto>;
}

export function useWifi() {
  const valor = use(Contexto);
  if (!valor) throw new Error('WifiProvider ausente');
  return valor;
}
