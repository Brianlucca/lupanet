import { View } from 'react-native';

import { highest } from '@/features/velocidade/lib/speedStats';
import type { SpeedTest } from '@/types';
import { Cartao } from '@/ui/Cartao';
import { dataHora } from '@/ui/formato';
import { Texto } from '@/ui/Texto';

import { Barra } from './Barra';
import { GraficoSeries } from './GraficoSeries';
import { Medida } from './metricas';

const PONTOS = 12;
const COMPARADOS = 5;

export function GraficosVelocidade({ testes }: { testes: SpeedTest[] }) {
  const emOrdem = testes.slice(0, PONTOS).reverse();
  const comparados = testes.slice(0, COMPARADOS);
  const maximo = highest(comparados, ['download', 'upload']);
  return (
    <>
      {emOrdem.length > 1 && (
        <Cartao titulo="Evolução da velocidade">
          <GraficoSeries testes={emOrdem} campos={['download', 'upload']} />
        </Cartao>
      )}
      <Cartao titulo="Download x upload">
        {comparados.map((teste) => (
          <View key={teste.id} accessible className="gap-1 py-1">
            <Texto tipo="apoio">{`${teste.name || teste.site}, ${dataHora(teste.timestamp)}`}</Texto>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1">
              <Medida campo="download" valor={teste.download} />
              <Medida campo="upload" valor={teste.upload} />
            </View>
            <Barra campo="download" valor={teste.download} maximo={maximo} />
            <Barra campo="upload" valor={teste.upload} maximo={maximo} />
          </View>
        ))}
      </Cartao>
      {emOrdem.length > 1 && (
        <Cartao titulo="Ping e bufferbloat">
          <GraficoSeries testes={emOrdem} campos={['ping', 'bufferbloat']} />
        </Cartao>
      )}
    </>
  );
}
