import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import type { SpeedField } from '@/features/velocidade/lib/speed';
import { highest } from '@/features/velocidade/lib/speedStats';
import type { SpeedTest } from '@/types';
import { useCores } from '@/ui/cores';
import { dataHora } from '@/ui/formato';
import { Texto } from '@/ui/Texto';

import { IconeMetrica, medida, METRICAS, useCorMetrica } from './metricas';

const ALTURA = 120;
const MARGEM = 6;

export function GraficoSeries({ testes, campos }: { testes: SpeedTest[]; campos: SpeedField[] }) {
  const cores = useCores();
  const cor = useCorMetrica();
  const [largura, setLargura] = useState(0);
  const maximo = highest(testes, campos);
  const passo = testes.length > 1 ? (largura - MARGEM * 2) / (testes.length - 1) : 0;
  const pontos = (campo: SpeedField) =>
    testes.flatMap((teste, i) => {
      const valor = teste[campo];
      if (valor === null) return [];
      return [{ x: MARGEM + i * passo, y: ALTURA - MARGEM - (valor / maximo) * (ALTURA - MARGEM * 2) }];
    });
  const ultimo = testes[testes.length - 1];
  const legenda = campos.map((campo) => {
    const valor = ultimo[campo];
    return `${METRICAS[campo].nome}: ${valor === null ? 'não medido' : medida(campo, valor)}`;
  });
  return (
    <View className="gap-2" accessible accessibilityLabel={`Evolução. Último teste: ${legenda.join(', ')}.`}>
      <Texto tipo="apoio">{`Máximo: ${medida(campos[0], maximo)}`}</Texto>
      <View onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
        <Svg width={largura} height={ALTURA}>
          {[MARGEM, ALTURA / 2, ALTURA - MARGEM].map((y) => (
            <Line key={y} x1={0} x2={largura} y1={y} y2={y} stroke={cores.borda} />
          ))}
          {campos.map((campo, serie) => (
            <Polyline
              key={campo}
              points={pontos(campo).map((p) => `${p.x},${p.y}`).join(' ')}
              stroke={cor(campo)}
              strokeWidth={2}
              strokeDasharray={serie ? '6 4' : undefined}
              fill="none"
            />
          ))}
          {campos.flatMap((campo) =>
            pontos(campo).map((p, i) => <Circle key={`${campo}${i}`} cx={p.x} cy={p.y} r={4} fill={cor(campo)} />),
          )}
        </Svg>
      </View>
      <View className="flex-row flex-wrap justify-between gap-x-4">
        <Texto tipo="apoio">{dataHora(testes[0].timestamp)}</Texto>
        <Texto tipo="apoio">{dataHora(ultimo.timestamp)}</Texto>
      </View>
      <Texto tipo="apoio">Último teste:</Texto>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1">
        {legenda.map((texto, i) => (
          <View key={campos[i]} className="max-w-full flex-row items-center gap-1">
            <IconeMetrica campo={campos[i]} />
            <Texto tipo="apoio" className="shrink">
              {texto}
            </Texto>
          </View>
        ))}
      </View>
    </View>
  );
}
