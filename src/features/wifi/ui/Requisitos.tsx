import { wifiDisponivel } from '@wifi';
import * as IntentLauncher from 'expo-intent-launcher';
import type { ReactNode } from 'react';
import { Linking } from 'react-native';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Esqueleto } from '@/ui/Esqueleto';
import { Estado } from '@/ui/Estado';

function abrirAjuste(acao: IntentLauncher.ActivityAction) {
  IntentLauncher.startActivityAsync(acao).catch(() => Linking.openSettings());
}

export function Requisitos({ conectado = true, children }: { conectado?: boolean; children: ReactNode }) {
  const { status, connection, falhou, negadaDeVez, pedirPermissao } = useWifi();
  if (!wifiDisponivel) {
    return (
      <Estado
        icone="cellphone-arrow-down"
        titulo="Precisa do app instalado"
        frase="O Expo Go não consegue ler o Wi-Fi. Instale o LupaNet para usar esta tela."
      />
    );
  }
  if (falhou) {
    return <Estado icone="alert-circle-outline" titulo="Não deu para ler o Wi-Fi" frase="Feche o app e abra de novo." />;
  }
  if (!status) return <Esqueleto />;
  if (!status.hasFineLocation) {
    return (
      <Estado
        icone="map-marker-outline"
        titulo="Precisamos da localização"
        frase="O Android exige essa permissão para ler redes Wi-Fi. Nada sai do seu aparelho."
        botao={negadaDeVez ? 'Abrir ajustes' : 'Permitir'}
        aoTocar={negadaDeVez ? () => Linking.openSettings() : pedirPermissao}
      />
    );
  }
  if (!status.locationEnabled) {
    return (
      <Estado
        icone="map-marker-off-outline"
        titulo="Ligue a localização"
        frase="Sem ela o Android não mostra as redes por perto."
        botao="Ligar localização"
        aoTocar={() => abrirAjuste(IntentLauncher.ActivityAction.LOCATION_SOURCE_SETTINGS)}
      />
    );
  }
  if (!status.wifiEnabled || (conectado && !connection)) {
    return (
      <Estado
        icone="wifi-off"
        titulo="Você não está no Wi-Fi"
        frase="Conecte a uma rede para medir o sinal."
        botao="Abrir Wi-Fi"
        aoTocar={() => abrirAjuste(IntentLauncher.ActivityAction.WIFI_SETTINGS)}
      />
    );
  }
  return children;
}
