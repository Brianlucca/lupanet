import { useRouter } from 'expo-router';

import { formatNumber } from '@/features/velocidade/lib/speed';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { useGuardado } from '@/hooks/useGuardado';
import { HOST_INTERNET, usePing } from '@/hooks/usePing';
import { canHandle } from '@/lib/usage';
import { listSpeedTests } from '@/storage/speed';
import type { UseCase, Verdict } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { dataHora } from '@/ui/formato';
import type { Qualidade } from '@/ui/qualidade';
import { Selo } from '@/ui/Selo';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

const usos: Record<UseCase, string> = { '4k': 'Vídeo em 4K', jogo: 'Jogo online', video: 'Videochamada' };

const vereditos: Record<Verdict, Qualidade> = {
  sim: { palavra: 'Sim', tom: 'bom' },
  talvez: { palavra: 'Talvez', tom: 'medio' },
  nao: { palavra: 'Não', tom: 'ruim' },
};

const soWifi: Record<Verdict, Qualidade> = {
  sim: { palavra: 'Wi-Fi ok', tom: 'bom' },
  talvez: { palavra: 'Wi-Fi no limite', tom: 'medio' },
  nao: { palavra: 'Wi-Fi não dá conta', tom: 'ruim' },
};

function Estimativa() {
  const router = useRouter();
  const { dados } = useGuardado(listSpeedTests);
  const { connection, ultimoPing, guardarPing } = useWifi();
  const { medindo, erro, medir } = usePing();
  if (!connection) return null;
  const teste = dados?.find((t) => !t.ssid || t.ssid === connection.ssid);
  const medirAgora = async () => {
    const stats = await medir(HOST_INTERNET);
    if (stats) guardarPing(stats);
  };
  return (
    <>
      <Botao titulo={medindo ? 'Medindo...' : 'Medir agora'} aoTocar={medirAgora} desativado={medindo} />
      {erro && <Aviso texto="Não deu para medir. Confira a conexão e tente de novo." />}
      {ultimoPing &&
        canHandle(ultimoPing, connection, teste).map((item) => (
          <Cartao key={item.use} titulo={usos[item.use]}>
            <Selo {...(teste ? vereditos : soWifi)[item.verdict]} />
            <Texto>{item.reason}</Texto>
          </Cartao>
        ))}
      {teste ? (
        <Texto tipo="apoio">
          {`Estimativa com Wi-Fi, ping e o teste de ${dataHora(teste.timestamp)}: ${formatNumber(teste.download)} Mbps para baixar e ${formatNumber(teste.upload)} Mbps para enviar.`}
        </Texto>
      ) : (
        <>
          <Texto tipo="apoio">
            Sem teste de velocidade desta rede, só dá para avaliar o Wi-Fi. Teste a internet para uma resposta completa.
          </Texto>
          <Botao titulo="Testar velocidade" variante="secundario" aoTocar={() => router.push('/velocidade')} />
        </>
      )}
    </>
  );
}

export default function Aguenta() {
  return (
    <Tela>
      <Requisitos>
        <Estimativa />
      </Requisitos>
    </Tela>
  );
}
