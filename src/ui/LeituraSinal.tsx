import { Text, View } from 'react-native';

import { fundoTom, qualidadeSinal } from './qualidade';
import { Selo } from './Selo';
import { Texto } from './Texto';

export function LeituraSinal({ rssi }: { rssi: number }) {
  const qualidade = qualidadeSinal(rssi);
  const largura = Math.max(2, Math.min(100, ((rssi + 100) / 70) * 100));
  return (
    <View className="gap-2" accessible accessibilityLabel={`Sinal ${rssi} dBm, ${qualidade.palavra}`}>
      <View className="flex-row flex-wrap items-baseline gap-2">
        <Text maxFontSizeMultiplier={1.5} className="text-leitura font-bold text-texto" style={{ fontVariant: ['tabular-nums'] }}>
          {rssi}
        </Text>
        <Texto tipo="secao">
          dBm
        </Texto>
      </View>
      <Selo {...qualidade} />
      <View className="h-2 overflow-hidden rounded-full bg-borda">
        <View className={`h-2 rounded-full ${fundoTom[qualidade.tom]}`} style={{ width: `${largura}%` }} />
      </View>
    </View>
  );
}
