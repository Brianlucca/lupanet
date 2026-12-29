import { useRouter } from 'expo-router';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { BAND_LABEL, bandOf, channelOf } from '@/lib/channels';
import { detectDrops } from '@/lib/signal';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { nomeRede } from '@/ui/formato';
import { GraficoLinha } from '@/ui/GraficoLinha';
import { ItemLista } from '@/ui/ItemLista';
import { LeituraSinal } from '@/ui/LeituraSinal';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function AoVivo() {
  const router = useRouter();
  const { connection, amostras, melhor } = useWifi();
  if (!connection) return null;
  const perda = melhor === null ? 0 : melhor - connection.rssi;
  const quedas = detectDrops(amostras).length;
  return (
    <>
      <Cartao titulo={nomeRede(connection.ssid)}>
        <Texto tipo="apoio">{`${BAND_LABEL[bandOf(connection.frequency)]}, canal ${channelOf(connection.frequency)}`}</Texto>
        <LeituraSinal rssi={connection.rssi} />
        <Texto tipo="apoio">
          dBm é a força do sinal: quanto mais perto de zero, melhor. -50 é ótimo, -80 é ruim. A diferença entre duas
          leituras é dada em dB.
        </Texto>
      </Cartao>
      <Botao titulo="Ir para Cômodos" aoTocar={() => router.push('/comodos')} />
      <Cartao titulo="Nos últimos instantes">
        <GraficoLinha
          valores={amostras.map((a) => a.rssi)}
          min={-100}
          max={-30}
          unidade="dBm"
          rotulo={`Gráfico do sinal. Agora ${connection.rssi} dBm, melhor ${melhor} dBm.`}
        />
        <Texto>{`Melhor desta sessão: ${melhor} dBm`}</Texto>
        <Texto>{perda > 0 ? `Perda em relação ao melhor: ${perda} dB` : 'Você está no melhor ponto até agora'}</Texto>
        <Texto>{`Trechos muito fracos ou sem sinal: ${quedas}`}</Texto>
      </Cartao>
      <ItemLista
        icone="router-wireless"
        titulo="Lugar do roteador"
        detalhe="Meça antes e depois de mover"
        aoTocar={() => router.push('/roteador')}
      />
    </>
  );
}

export default function Sinal() {
  return (
    <Tela titulo="Sinal">
      <Requisitos>
        <AoVivo />
      </Requisitos>
    </Tela>
  );
}
