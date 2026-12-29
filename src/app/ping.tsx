import { useState } from 'react';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { HOST_INTERNET, usePing } from '@/hooks/usePing';
import { pingVerdict } from '@/lib/ping';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { milissegundos } from '@/ui/formato';
import { GraficoLinha } from '@/ui/GraficoLinha';
import type { Qualidade } from '@/ui/qualidade';
import { Segmentado } from '@/ui/Segmentado';
import { Selo } from '@/ui/Selo';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

type Destino = 'internet' | 'roteador';

const palavras = { bom: 'Bom', fraco: 'Fraco', ruim: 'Ruim' };
const tons: Record<keyof typeof palavras, Qualidade['tom']> = { bom: 'bom', fraco: 'medio', ruim: 'ruim' };

function Resultado({ medida }: { medida: NonNullable<ReturnType<typeof usePing>['medida']> }) {
  const { resultado, stats } = medida;
  const maximo = Math.max(20, ...resultado.samplesMs.map((ms) => ms ?? 0));
  const { level, phrase } = pingVerdict(stats);
  return (
    <Cartao titulo={`Resultado para ${resultado.host}`}>
      <Selo palavra={palavras[level]} tom={tons[level]} />
      <Texto>{phrase}</Texto>
      <Texto>{`Tempo médio: ${milissegundos(stats.avg)}`}</Texto>
      <Texto>{`Variação (jitter): ${milissegundos(stats.jitter)}`}</Texto>
      <Texto>{`Perda de pacotes: ${stats.lossPct}%`}</Texto>
      <GraficoLinha
        valores={resultado.samplesMs}
        min={0}
        max={maximo}
        unidade="ms"
        rotulo={`Tempos de resposta. Média ${milissegundos(stats.avg)}.`}
      />
      <Texto tipo="apoio">
        Tempo médio (ping) é quanto a resposta demora. Jitter é o quanto essa demora oscila. Perda é a parte dos pedidos
        que ficou sem resposta. Nos três, quanto menor, melhor.
      </Texto>
      {resultado.method === 'tcp' && <Texto tipo="apoio">Medido por conexão TCP.</Texto>}
    </Cartao>
  );
}

function Medidor() {
  const { connection, guardarPing } = useWifi();
  const { medindo, erro, medida, medir } = usePing();
  const [destino, setDestino] = useState<Destino>('internet');
  const host = destino === 'internet' ? HOST_INTERNET : connection?.gateway;
  const testar = async () => {
    if (!host) return;
    const stats = await medir(host);
    if (stats && destino === 'internet') guardarPing(stats);
  };
  return (
    <>
      <Segmentado
        opcoes={[
          { valor: 'internet', nome: 'Internet' },
          { valor: 'roteador', nome: 'Roteador' },
        ]}
        valor={destino}
        aoMudar={setDestino}
      />
      <Botao titulo={medindo ? 'Testando...' : 'Testar ping'} aoTocar={testar} desativado={medindo || !host} />
      {!host && <Aviso texto="O Android não informou o endereço do roteador." />}
      {erro && <Aviso texto="Não deu para testar. Confira a conexão e tente de novo." />}
      {medindo && <Esqueleto />}
      {medida && <Resultado medida={medida} />}
    </>
  );
}

export default function Ping() {
  return (
    <Tela>
      <Requisitos>
        <Medidor />
      </Requisitos>
    </Tela>
  );
}
