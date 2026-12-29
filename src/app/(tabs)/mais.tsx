import { wifiDisponivel } from '@wifi';
import { useRouter } from 'expo-router';
import { Alert, Linking } from 'react-native';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { ItemLista } from '@/ui/ItemLista';
import { Tela } from '@/ui/Tela';

export default function Mais() {
  const router = useRouter();
  const gateway = useWifi().connection?.gateway;

  const abrirRoteador = () => {
    if (!gateway) {
      Alert.alert(
        'Sem roteador à vista',
        wifiDisponivel ? 'Conecte a uma rede Wi-Fi para abrir a página do roteador.' : 'Precisa do app instalado.',
      );
      return;
    }
    Linking.openURL(`http://${gateway}`).catch(() => Alert.alert('Não deu para abrir', `Digite ${gateway} no navegador.`));
  };

  return (
    <Tela titulo="Mais">
      <ItemLista icone="history" titulo="Histórico" aoTocar={() => router.push('/historico')} />
      <ItemLista icone="file-pdf-box" titulo="Relatório em PDF" aoTocar={() => router.push('/relatorio')} />
      <ItemLista icone="qrcode" titulo="QR Code do Wi-Fi" aoTocar={() => router.push('/qrcode')} />
      <ItemLista
        icone="router-wireless"
        titulo="Abrir página do roteador"
        detalhe={
          gateway
            ? `${gateway}. A senha costuma estar na etiqueta do roteador.`
            : wifiDisponivel
              ? 'Precisa estar no Wi-Fi'
              : 'Precisa do app instalado'
        }
        aoTocar={abrirRoteador}
      />
      <ItemLista icone="information-outline" titulo="Sobre e privacidade" aoTocar={() => router.push('/sobre')} />
    </Tela>
  );
}
