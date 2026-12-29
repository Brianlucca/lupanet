import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { coresMarca } from './cores';

export const TAMANHO_MARCA = 200;

export type ParteMarca = 'lupa' | 'ponto' | 'arcoMenor' | 'arcoMaior';

const traco = { stroke: coresMarca.traco, strokeLinecap: 'round' as const, fill: 'none' };

function Desenho({ parte }: { parte: ParteMarca }) {
  if (parte === 'ponto') return <Circle cx={463} cy={558} r={46} fill={coresMarca.ponto} />;
  if (parte === 'arcoMenor') return <Path d="M388.8 483.8A105 105 0 0 1 537.2 483.8" strokeWidth={56} {...traco} />;
  if (parte === 'arcoMaior') return <Path d="M321.6 416.6A200 200 0 0 1 604.4 416.6" strokeWidth={56} {...traco} />;
  return (
    <>
      <Circle cx={463} cy={463} r={270} strokeWidth={72} {...traco} />
      <Path d="M672 672L811 811" strokeWidth={112} {...traco} />
    </>
  );
}

export function Marca({ parte }: { parte: ParteMarca }) {
  return (
    <Svg width={TAMANHO_MARCA} height={TAMANHO_MARCA} viewBox="-56.9 -56.9 1137.8 1137.8">
      <Desenho parte={parte} />
    </Svg>
  );
}

const partes: ParteMarca[] = ['lupa', 'arcoMaior', 'arcoMenor', 'ponto'];

export function Logo({ tamanho = 40 }: { tamanho?: number }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={tamanho} height={tamanho} viewBox="32 32 960 960">
        <Rect x={32} y={32} width={960} height={960} rx={220} fill={coresMarca.fundoClaro} />
        {partes.map((parte) => (
          <Desenho key={parte} parte={parte} />
        ))}
      </Svg>
    </View>
  );
}
