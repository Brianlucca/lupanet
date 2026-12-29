import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { View } from 'react-native';

import { formatNumber, SPEED_LIMITS, type SpeedField } from '@/features/velocidade/lib/speed';
import { useCores } from '@/ui/cores';
import type { NomeIcone } from '@/ui/Icone';
import { Texto } from '@/ui/Texto';

export const METRICAS: Record<SpeedField, { nome: string; icone: NomeIcone; serie: number }> = {
  download: { nome: 'Download', icone: 'arrow-down-bold-circle', serie: 0 },
  upload: { nome: 'Upload', icone: 'arrow-up-bold-circle', serie: 2 },
  ping: { nome: 'Ping', icone: 'timer-outline', serie: 1 },
  bufferbloat: { nome: 'Bufferbloat', icone: 'waves', serie: 3 },
};

export const medida = (campo: SpeedField, valor: number) =>
  `${campo === 'bufferbloat' ? '+' : ''}${formatNumber(valor)} ${SPEED_LIMITS[campo].unit}`;

export const useCorMetrica = () => {
  const { series } = useCores();
  return (campo: SpeedField) => series[METRICAS[campo].serie];
};

export function IconeMetrica({ campo, tamanho = 20 }: { campo: SpeedField; tamanho?: number }) {
  const cor = useCorMetrica();
  return (
    <MaterialCommunityIcons
      name={METRICAS[campo].icone}
      size={tamanho}
      color={cor(campo)}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

export function Medida({ campo, valor }: { campo: SpeedField; valor: number }) {
  return (
    <View className="flex-row items-center gap-1">
      <IconeMetrica campo={campo} />
      <Texto className="font-semibold">{medida(campo, valor)}</Texto>
    </View>
  );
}
