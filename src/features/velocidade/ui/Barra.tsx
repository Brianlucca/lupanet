import { View } from 'react-native';

import type { SpeedField } from '@/features/velocidade/lib/speed';

import { useCorMetrica } from './metricas';

export function Barra({ campo, valor, maximo }: { campo: SpeedField; valor: number; maximo: number }) {
  const cor = useCorMetrica();
  return (
    <View className="h-2 overflow-hidden rounded-full bg-borda">
      <View className="h-2 rounded-full" style={{ width: `${Math.min(100, (valor / maximo) * 100)}%`, backgroundColor: cor(campo) }} />
    </View>
  );
}
