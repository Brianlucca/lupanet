import '../global.css';

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { ScanProvider } from '@/hooks/ScanProvider';
import { WifiProvider } from '@/hooks/WifiProvider';
import { Abertura } from '@/ui/Abertura';
import { useCores } from '@/ui/cores';

const titulos = {
  nota: 'Nota e dicas',
  aguenta: 'Minha internet aguenta?',
  seguranca: 'Segurança',
  comodos: 'Cômodos',
  roteador: 'Lugar do roteador',
  ping: 'Ping',
  dns: 'Teste de DNS',
  'velocidade/index': 'Velocidade',
  'velocidade/[site]': 'Velocidade',
  aparelhos: 'Aparelhos na rede',
  historico: 'Histórico',
  relatorio: 'Relatório em PDF',
  qrcode: 'QR Code do Wi-Fi',
  sobre: 'Sobre e privacidade',
};

export default function Raiz() {
  const escuro = useColorScheme() !== 'light';
  const cores = useCores();
  const base = escuro ? DarkTheme : DefaultTheme;
  const tema = {
    ...base,
    colors: {
      ...base.colors,
      background: cores.fundo,
      card: cores.superficie,
      border: cores.borda,
      text: cores.texto,
      primary: cores.primaria,
    },
  };
  return (
    <ThemeProvider value={tema}>
      <WifiProvider>
        <ScanProvider>
          <Stack screenOptions={{ headerTitleStyle: { fontSize: 18 } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Voltar' }} />
            {Object.entries(titulos).map(([nome, titulo]) => (
              <Stack.Screen key={nome} name={nome} options={{ title: titulo }} />
            ))}
          </Stack>
          <StatusBar style="auto" />
          <Abertura />
        </ScanProvider>
      </WifiProvider>
    </ThemeProvider>
  );
}
