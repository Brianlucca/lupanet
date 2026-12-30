import Wifi, { wifiDisponivel } from '@wifi';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { pingStats } from '@/lib/ping';
import {
  addServiceSamples,
  clearServiceHistory,
  getHiddenServices,
  getServiceHistory,
  showAllServices,
  toggleHiddenService,
  type HistoricoServicos,
} from '@/storage/services';

import { ID_ROTEADOR, SERVICOS } from '../lib/catalog';
import { emLotes, medirSite, SIMULTANEOS } from '../lib/medir';
import type { Amostra } from '../lib/status';

async function medirRoteador(gateway: string): Promise<number | null> {
  return pingStats(await Wifi.ping(gateway, 3, 1000)).avg;
}

function useValorServicos() {
  const { connection, rede } = useWifi();
  const gateway = connection?.gateway ?? null;
  const redeAtual = useRef(rede);
  const [redeTestada, setRedeTestada] = useState<string | null>(null);
  const [ocultos, setOcultos] = useState<string[] | null>(null);
  const [historico, setHistorico] = useState<HistoricoServicos>({});
  const [atual, setAtual] = useState<Record<string, Amostra>>({});
  const [testando, setTestando] = useState<string[]>([]);
  const [roteador, setRoteador] = useState<{ gateway: string; amostra: Amostra | null } | null>(null);
  const [repetindoRoteador, setRepetindoRoteador] = useState(false);
  const medido = useRef<string | null>(null);
  const emCurso = useRef(false);

  const gravar = useCallback(async (novas: Record<string, Amostra>) => {
    try {
      await addServiceSamples(novas);
      setHistorico(await getServiceHistory());
    } catch {
      return;
    }
  }, []);

  const testarSites = useCallback(
    async (ids: string[]) => {
      if (emCurso.current) return;
      const alvos = SERVICOS.filter((s) => ids.includes(s.id));
      if (!alvos.length) return;
      emCurso.current = true;
      setTestando(alvos.map((s) => s.id));
      const novas: Record<string, Amostra> = {};
      try {
        await emLotes(alvos, SIMULTANEOS, async ({ id, url }) => {
          const amostra = { t: Date.now(), ms: await medirSite(url!) };
          novas[id] = amostra;
          setAtual((antes) => ({ ...antes, [id]: amostra }));
          setTestando((antes) => antes.filter((outro) => outro !== id));
        });
        setRedeTestada(redeAtual.current);
        await gravar(novas);
      } finally {
        emCurso.current = false;
        setTestando([]);
      }
    },
    [gravar],
  );

  const testarRoteador = useCallback(
    async (alvo: string) => {
      medido.current = alvo;
      try {
        const amostra = { t: Date.now(), ms: await medirRoteador(alvo) };
        setRoteador({ gateway: alvo, amostra });
        await gravar({ [ID_ROTEADOR]: amostra });
      } catch {
        setRoteador({ gateway: alvo, amostra: null });
      } finally {
        setRepetindoRoteador(false);
      }
    },
    [gravar],
  );

  useEffect(() => {
    redeAtual.current = rede;
  }, [rede]);

  useEffect(() => {
    getServiceHistory().then(setHistorico).catch(() => {});
    getHiddenServices()
      .catch((): string[] => [])
      .then((lista) => {
        setOcultos(lista);
        testarSites(SERVICOS.map((s) => s.id).filter((id) => !lista.includes(id)));
      });
  }, [testarSites]);

  const mostraRoteador = ocultos !== null && !ocultos.includes(ID_ROTEADOR);
  const alvoRoteador = wifiDisponivel && mostraRoteador ? gateway : null;

  useEffect(() => {
    if (alvoRoteador && medido.current !== alvoRoteador) testarRoteador(alvoRoteador);
  }, [alvoRoteador, testarRoteador]);

  const visiveis = useMemo(() => SERVICOS.filter((s) => !ocultos?.includes(s.id)), [ocultos]);

  const atualizar = useCallback(() => {
    testarSites(visiveis.map((s) => s.id));
    if (alvoRoteador) {
      setRepetindoRoteador(true);
      testarRoteador(alvoRoteador);
    }
  }, [visiveis, alvoRoteador, testarSites, testarRoteador]);

  const alternar = useCallback((id: string) => toggleHiddenService(id).then(setOcultos), []);
  const mostrarTodos = useCallback(() => showAllServices().then(() => setOcultos([])), []);
  const apagar = useCallback((id: string) => clearServiceHistory(id).then(setHistorico), []);

  const resultadoRoteador = roteador && roteador.gateway === alvoRoteador ? roteador.amostra : null;
  const testandoRoteador = !!alvoRoteador && (repetindoRoteador || roteador?.gateway !== alvoRoteador);

  return {
    ocultos,
    visiveis,
    mostraRoteador,
    gateway,
    historico,
    atual,
    testando,
    roteador: resultadoRoteador,
    mudouRede: !!rede && !!redeTestada && rede !== redeTestada,
    testandoRoteador,
    ocupado: testando.length > 0 || testandoRoteador,
    atualizar,
    alternar,
    mostrarTodos,
    apagar,
  };
}

const Contexto = createContext<ReturnType<typeof useValorServicos> | null>(null);

export function ServicosProvider({ children }: { children: ReactNode }) {
  return <Contexto value={useValorServicos()}>{children}</Contexto>;
}

export function useServicos() {
  const valor = use(Contexto);
  if (!valor) throw new Error('ServicosProvider ausente');
  return valor;
}
