import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Path, Text as TextoSvg } from 'react-native-svg';

import { channelOf } from '@/lib/channels';
import type { Band, Network } from '@/types';
import { coresDasRedes, useCores } from '@/ui/cores';
import { nomeRede } from '@/ui/formato';

const faixas: Record<Band, { de: number; ate: number; marcas: number[] }> = {
  '2.4': { de: 2400, ate: 2496, marcas: [2412, 2437, 2462] },
  '5': { de: 5150, ate: 5895, marcas: [5180, 5320, 5500, 5660, 5825] },
  '6': { de: 5925, ate: 7125, marcas: [5955, 6195, 6435, 6675, 6915] },
};

const ALTURA = 180;
const BASE = ALTURA - 20;

interface Props {
  redes: Network[];
  banda: Band;
  minhaBssid?: string | null;
  rotulo: string;
}

export function GraficoCanais({ redes, banda, minhaBssid, rotulo }: Props) {
  const cores = useCores();
  const [largura, setLargura] = useState(0);
  const { de, ate, marcas } = faixas[banda];
  const x = (mhz: number) => ((mhz - de) / (ate - de)) * largura;
  const topo = (rssi: number) => BASE - (Math.min(70, Math.max(4, rssi + 100)) / 70) * (BASE - 16);
  const meio = (r: Network) => r.centerFrequency || r.frequency;
  const curva = (r: Network) => {
    const largo = (r.widthMhz || 20) / 2;
    return `M ${x(meio(r) - largo)} ${BASE} Q ${x(meio(r))} ${2 * topo(r.rssi) - BASE} ${x(meio(r) + largo)} ${BASE}`;
  };
  const minha = redes.find((r) => r.bssid === minhaBssid);
  const traco = coresDasRedes(redes, cores, minhaBssid);
  return (
    <View accessible accessibilityLabel={rotulo} onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
      <Svg width={largura} height={ALTURA}>
        <Line x1={0} x2={largura} y1={BASE} y2={BASE} stroke={cores.borda} />
        {redes
          .filter((r) => r !== minha)
          .map((r) => (
            <Path key={r.bssid} d={curva(r)} stroke={traco.get(r.bssid)} strokeWidth={1.5} fill="none" />
          ))}
        {minha && <Path d={curva(minha)} stroke={cores.primaria} strokeWidth={3} fill={cores.primaria} fillOpacity={0.3} />}
        {minha && (
          <TextoSvg
            x={Math.min(largura - 50, Math.max(50, x(meio(minha))))}
            y={topo(minha.rssi) - 4}
            fill={cores.texto}
            fontSize={13}
            textAnchor="middle">
            {nomeRede(minha.ssid).slice(0, 14)}
          </TextoSvg>
        )}
        {marcas.map((mhz) => (
          <TextoSvg key={mhz} x={x(mhz)} y={ALTURA - 4} fill={cores.textoSuave} fontSize={13} textAnchor="middle">
            {channelOf(mhz)}
          </TextoSvg>
        ))}
      </Svg>
    </View>
  );
}
