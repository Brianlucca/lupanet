import { useRouter } from 'expo-router';

import { ItemLista } from '@/ui/ItemLista';
import { Tela } from '@/ui/Tela';

export default function Testes() {
  const router = useRouter();
  return (
    <Tela titulo="Testes">
      <ItemLista icone="pulse" titulo="Ping e traceroute" detalhe="Demora, perda e caminho até um site" aoTocar={() => router.push('/ping')} />
      <ItemLista icone="dns-outline" titulo="DNS" detalhe="Qual servidor responde mais rápido" aoTocar={() => router.push('/dns')} />
      <ItemLista icone="speedometer" titulo="Velocidade" detalhe="Escolha um site de teste" aoTocar={() => router.push('/velocidade')} />
      <ItemLista icone="devices" titulo="Aparelhos" detalhe="Quem responde na sua rede" aoTocar={() => router.push('/aparelhos')} />
    </Tela>
  );
}
