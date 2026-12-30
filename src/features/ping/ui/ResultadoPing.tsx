import type { usePing } from '@/hooks/usePing';
import { pingVerdict } from '@/lib/ping';
import { Cartao } from '@/ui/Cartao';
import { milissegundos } from '@/ui/formato';
import { GraficoLinha } from '@/ui/GraficoLinha';
import type { Qualidade } from '@/ui/qualidade';
import { Selo } from '@/ui/Selo';
import { Texto } from '@/ui/Texto';

const palavras = { bom: 'Bom', fraco: 'Fraco', ruim: 'Ruim' };
const tons: Record<keyof typeof palavras, Qualidade['tom']> = { bom: 'bom', fraco: 'medio', ruim: 'ruim' };

export function ResultadoPing({ medida }: { medida: NonNullable<ReturnType<typeof usePing>['medida']> }) {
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
