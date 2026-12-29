import Wifi from '@wifi';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import type { ScanSnapshot } from '@/types';

const JANELA = 120000;
const LIMITE = 4;
const NOVA_TENTATIVA = 30000;

function useContagem(ate: number) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (!ate) return;
    const contar = () => setAgora(Date.now());
    const primeiro = setTimeout(contar, 0);
    const timer = setInterval(contar, 1000);
    return () => {
      clearTimeout(primeiro);
      clearInterval(timer);
    };
  }, [ate]);
  return ate ? Math.max(0, Math.ceil((ate - Math.max(agora, ate - JANELA)) / 1000)) : 0;
}

function useValorScan() {
  const [snapshot, setSnapshot] = useState<ScanSnapshot | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);
  const [liberaEm, setLiberaEm] = useState(0);
  const feitos = useRef<number[]>([]);
  const emCurso = useRef<Promise<ScanSnapshot | null> | null>(null);

  const executar = useCallback(async () => {
    setCarregando(true);
    setErro(false);
    try {
      const novo = await Wifi.scan();
      const agora = Date.now();
      feitos.current = feitos.current.filter((t) => agora - t < JANELA);
      if (novo.fresh) feitos.current.push(agora);
      const cheio = feitos.current.length >= LIMITE;
      if (cheio) setLiberaEm(feitos.current[0] + JANELA);
      else setLiberaEm(novo.fresh ? 0 : agora + NOVA_TENTATIVA);
      setSnapshot(novo);
      return novo;
    } catch {
      setErro(true);
      return null;
    } finally {
      setCarregando(false);
    }
  }, []);

  const atualizar = useCallback(() => {
    emCurso.current ??= executar().finally(() => {
      emCurso.current = null;
    });
    return emCurso.current;
  }, [executar]);

  return { snapshot, redes: snapshot?.networks ?? [], carregando, erro, atualizar, espera: useContagem(liberaEm) };
}

const Contexto = createContext<ReturnType<typeof useValorScan> | null>(null);

export function ScanProvider({ children }: { children: ReactNode }) {
  return <Contexto value={useValorScan()}>{children}</Contexto>;
}

export function useScan() {
  const valor = use(Contexto);
  if (!valor) throw new Error('ScanProvider ausente');
  return valor;
}
