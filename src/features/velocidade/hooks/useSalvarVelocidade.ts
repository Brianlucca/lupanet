import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import type { WebView, WebViewMessageEvent } from 'react-native-webview';

import { cleanName, emptyDraft, readingFromMessage, type SpeedReading, type SpeedValues } from '@/features/velocidade/lib/speed';
import { readScript, sameSite } from '@/features/velocidade/lib/speedScripts';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { addSpeedTest } from '@/storage/speed';

const ESPERA_MS = 3000;
const SEM_LEITURA: SpeedReading = { draft: emptyDraft, running: false };

interface Site {
  id: string;
  nome: string;
  url: string;
}

export function useSalvarVelocidade(site: Site | undefined) {
  const { connection } = useWifi();
  const web = useRef<WebView<object>>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [leitura, setLeitura] = useState<SpeedReading | null>(null);

  const cancelarEspera = () => {
    if (espera.current) clearTimeout(espera.current);
    espera.current = null;
  };

  useEffect(() => cancelarEspera, []);

  const abrir = (lida: SpeedReading) => {
    cancelarEspera();
    setLeitura(lida);
  };

  const pedir = () => {
    if (!site) return;
    cancelarEspera();
    espera.current = setTimeout(() => abrir(SEM_LEITURA), ESPERA_MS);
    web.current?.injectJavaScript(readScript(site.id));
  };

  const receber = ({ nativeEvent }: WebViewMessageEvent) => {
    if (!espera.current || !site || !sameSite(nativeEvent.url, site.url)) return;
    abrir(readingFromMessage(nativeEvent.data));
  };

  const salvar = async (valores: SpeedValues, nome: string) => {
    if (!site) return;
    setLeitura(null);
    try {
      await addSpeedTest({ ...valores, name: cleanName(nome), site: site.nome, ssid: connection?.ssid ?? null, timestamp: Date.now() });
      Alert.alert('Resultado salvo', 'Ele aparece em Velocidade e no Histórico.');
    } catch {
      Alert.alert('Não deu para salvar', 'Tente de novo.');
    }
  };

  return { web, leitura, pedir, receber, salvar, cancelar: () => setLeitura(null) };
}
