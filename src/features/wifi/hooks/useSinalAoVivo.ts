import Wifi, { wifiDisponivel } from '@wifi';
import { useEffect, useState } from 'react';

import { MAX_ROUTER_SAMPLES } from '@/storage/limits';
import type { Connection, SignalSample, WifiStatus } from '@/types';

interface Leitura {
  status: WifiStatus | null;
  connection: Connection | null;
  amostras: SignalSample[];
  melhor: number | null;
  rede: string | null;
  falhou: boolean;
}

const inicial: Leitura = { status: null, connection: null, amostras: [], melhor: null, rede: null, falhou: false };

async function ler() {
  const status = await Wifi.getStatus();
  const pode = status.hasFineLocation && status.locationEnabled && status.wifiEnabled;
  const connection = pode ? await Wifi.getConnection().catch(() => null) : null;
  return { status, connection, pode };
}

function acumular(anterior: Leitura, { status, connection, pode }: Awaited<ReturnType<typeof ler>>): Leitura {
  const trocou = !!connection?.ssid && !!anterior.rede && connection.ssid !== anterior.rede;
  const base = trocou ? inicial : anterior;
  const registrar = pode || base.amostras.length > 0;
  const amostra = { t: Date.now(), rssi: connection?.rssi ?? null };
  return {
    status,
    connection,
    amostras: registrar ? [...base.amostras, amostra].slice(-MAX_ROUTER_SAMPLES) : base.amostras,
    melhor: connection ? Math.max(connection.rssi, base.melhor ?? connection.rssi) : base.melhor,
    rede: connection?.ssid ?? base.rede,
    falhou: false,
  };
}

export function useSinalAoVivo(ativo: boolean) {
  const [leitura, setLeitura] = useState(inicial);
  useEffect(() => {
    if (!ativo || !wifiDisponivel) return;
    let vivo = true;
    let timer: ReturnType<typeof setTimeout>;
    const ciclo = async () => {
      try {
        const lido = await ler();
        if (vivo) setLeitura((anterior) => acumular(anterior, lido));
      } catch {
        if (vivo) setLeitura((anterior) => ({ ...anterior, falhou: true }));
      }
      if (vivo) timer = setTimeout(ciclo, 1000);
    };
    ciclo();
    return () => {
      vivo = false;
      clearTimeout(timer);
    };
  }, [ativo]);
  return leitura;
}
