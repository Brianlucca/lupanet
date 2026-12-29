import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { useCores } from './cores';
import { Texto } from './Texto';

interface Props {
  valores: (number | null)[];
  min: number;
  max: number;
  unidade: string;
  rotulo: string;
}

const ALTURA = 120;

export function GraficoLinha({ valores, min, max, unidade, rotulo }: Props) {
  const cores = useCores();
  const [largura, setLargura] = useState(0);
  const passo = valores.length > 1 ? (largura - 8) / (valores.length - 1) : 0;
  const y = (v: number) => ALTURA - 4 - ((Math.min(max, Math.max(min, v)) - min) / (max - min || 1)) * (ALTURA - 8);
  const trechos: { x: number; y: number }[][] = [[]];
  valores.forEach((valor, i) => {
    if (valor === null) trechos.push([]);
    else trechos[trechos.length - 1].push({ x: 4 + i * passo, y: y(valor) });
  });
  return (
    <View accessible accessibilityLabel={rotulo}>
      <Texto tipo="apoio">{`${Math.round(max)} ${unidade}`.trim()}</Texto>
      <View onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
        <Svg width={largura} height={ALTURA}>
          {[4, ALTURA / 2, ALTURA - 4].map((linha) => (
            <Line key={linha} x1={0} x2={largura} y1={linha} y2={linha} stroke={cores.borda} />
          ))}
          {trechos.map((pontos, i) =>
            pontos.length === 1 ? (
              <Circle key={i} cx={pontos[0].x} cy={pontos[0].y} r={3} fill={cores.primaria} />
            ) : (
              <Polyline
                key={i}
                points={pontos.map((p) => `${p.x},${p.y}`).join(' ')}
                stroke={cores.primaria}
                strokeWidth={2}
                fill="none"
              />
            ),
          )}
        </Svg>
      </View>
      <Texto tipo="apoio">{`${Math.round(min)} ${unidade}`.trim()}</Texto>
    </View>
  );
}
