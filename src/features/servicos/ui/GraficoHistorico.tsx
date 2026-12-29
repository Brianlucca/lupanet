import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline } from 'react-native-svg';

import { useCores } from '@/ui/cores';
import { dataHora, milissegundos } from '@/ui/formato';
import { Icone } from '@/ui/Icone';
import { fundoTom } from '@/ui/qualidade';
import { Texto } from '@/ui/Texto';

import { estadoDe, resumir, type Amostra, type Estado } from '../lib/status';
import { ESTADOS } from './estados';

const ALTURA = 140;
const MARGEM = 8;
const ORDEM: Estado[] = ['ok', 'lento', 'falhou'];

export function GraficoHistorico({ amostras, roteador }: { amostras: Amostra[]; roteador: boolean }) {
  const cores = useCores();
  const [largura, setLargura] = useState(0);
  const { minimo, media, maximo, falhas, total } = resumir(amostras);
  const teto = Math.max(roteador ? 20 : 200, maximo ?? 0);
  const passo = amostras.length > 1 ? (largura - MARGEM * 2) / (amostras.length - 1) : 0;
  const x = (i: number) => (amostras.length > 1 ? MARGEM + i * passo : largura / 2);
  const y = (ms: number) => ALTURA - MARGEM - (ms / teto) * (ALTURA - MARGEM * 2);
  const base = ALTURA - MARGEM;

  const trechos: { x: number; y: number }[][] = [[]];
  amostras.forEach((a, i) => {
    if (a.ms === null) trechos.push([]);
    else trechos[trechos.length - 1].push({ x: x(i), y: y(a.ms) });
  });

  const marca = (a: Amostra, i: number) => {
    const estado = estadoDe(a.ms, roteador);
    const cor = cores[ESTADOS[estado].tom];
    const cx = x(i);
    if (estado === 'falhou') {
      return (
        <Path
          key={a.t + ':' + i}
          d={`M ${cx - 4} ${base - 8} L ${cx + 4} ${base} M ${cx + 4} ${base - 8} L ${cx - 4} ${base}`}
          stroke={cor}
          strokeWidth={2}
        />
      );
    }
    const cy = y(a.ms!);
    if (estado === 'lento') {
      return <Polygon key={a.t + ':' + i} points={`${cx},${cy - 5} ${cx + 5},${cy + 4} ${cx - 5},${cy + 4}`} fill={cor} />;
    }
    return <Circle key={a.t + ':' + i} cx={cx} cy={cy} r={3} fill={cor} />;
  };

  const contagem = (estado: Estado) => amostras.filter((a) => estadoDe(a.ms, roteador) === estado).length;

  return (
    <>
      <View
        className="gap-2"
        accessible
        accessibilityLabel={`Latência nos últimos ${total} testes. Mínimo ${milissegundos(minimo)}, média ${milissegundos(media)}, máximo ${milissegundos(maximo)}, ${falhas} falhas.`}>
        <Texto tipo="apoio">{`${Math.round(teto)} ms`}</Texto>
        <View onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
          <Svg width={largura} height={ALTURA}>
            {[MARGEM, ALTURA / 2, base].map((linha) => (
              <Line key={linha} x1={0} x2={largura} y1={linha} y2={linha} stroke={cores.borda} />
            ))}
            {trechos
              .filter((pontos) => pontos.length > 1)
              .map((pontos, i) => {
                const linha = pontos.map((p) => `${p.x},${p.y}`).join(' ');
                return [
                  <Polygon
                    key={`a${i}`}
                    points={`${pontos[0].x},${base} ${linha} ${pontos[pontos.length - 1].x},${base}`}
                    fill={cores.primaria}
                    fillOpacity={0.18}
                  />,
                  <Polyline key={`l${i}`} points={linha} stroke={cores.primaria} strokeWidth={2} fill="none" />,
                ];
              })}
            {media !== null && (
              <Line x1={0} x2={largura} y1={y(media)} y2={y(media)} stroke={cores.series[2]} strokeWidth={2} strokeDasharray="6 4" />
            )}
            {amostras.map(marca)}
          </Svg>
        </View>
        <Texto tipo="apoio">0 ms. A linha tracejada é a média.</Texto>
        <View className="flex-row flex-wrap justify-between gap-x-4">
          <Texto tipo="apoio">{dataHora(amostras[0].t)}</Texto>
          <Texto tipo="apoio">{dataHora(amostras[amostras.length - 1].t)}</Texto>
        </View>
      </View>
      <View className="gap-2" accessible>
        <Texto className="font-semibold">Como foram os testes</Texto>
        <View className="h-4 flex-row gap-0.5 overflow-hidden rounded">
          {ORDEM.map((estado) =>
            contagem(estado) ? (
              <View key={estado} className={fundoTom[ESTADOS[estado].tom]} style={{ flex: contagem(estado) }} />
            ) : null,
          )}
        </View>
        <View className="flex-row flex-wrap gap-x-4 gap-y-1">
          {ORDEM.map((estado) => (
            <View key={estado} className="flex-row items-center gap-1">
              <Icone nome={ESTADOS[estado].icone} cor={ESTADOS[estado].tom} tamanho={16} />
              <Texto tipo="apoio">{`${ESTADOS[estado].palavra}: ${contagem(estado)}`}</Texto>
            </View>
          ))}
        </View>
      </View>
    </>
  );
}
