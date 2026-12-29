import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useCores } from '@/ui/cores';
import { qualidadeNota } from '@/ui/qualidade';
import { Selo } from '@/ui/Selo';

const TAMANHO = 180;
const TRACO = 14;
const RAIO = (TAMANHO - TRACO) / 2;
const VOLTA = 2 * Math.PI * RAIO;

export function AnelNota({ nota }: { nota: number }) {
  const cores = useCores();
  const qualidade = qualidadeNota(nota);
  const centro = TAMANHO / 2;
  return (
    <View className="items-center gap-2" accessible accessibilityLabel={`Nota ${nota} de 100, ${qualidade.palavra}`}>
      <View style={{ width: TAMANHO, height: TAMANHO }}>
        <Svg width={TAMANHO} height={TAMANHO}>
          <Circle cx={centro} cy={centro} r={RAIO} stroke={cores.borda} strokeWidth={TRACO} fill="none" />
          <Circle
            cx={centro}
            cy={centro}
            r={RAIO}
            stroke={cores[qualidade.tom]}
            strokeWidth={TRACO}
            fill="none"
            strokeDasharray={`${(VOLTA * nota) / 100} ${VOLTA}`}
            transform={`rotate(-90 ${centro} ${centro})`}
          />
        </Svg>
        <View className="absolute inset-0 items-center justify-center">
          <Text maxFontSizeMultiplier={1.2} className="text-leitura font-bold text-texto" style={{ fontVariant: ['tabular-nums'] }}>
            {nota}
          </Text>
        </View>
      </View>
      <Selo {...qualidade} />
    </View>
  );
}
