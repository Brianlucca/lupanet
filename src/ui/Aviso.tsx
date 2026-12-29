import { View } from 'react-native';

import { Icone } from './Icone';
import { Texto } from './Texto';

export function Aviso({ texto }: { texto: string }) {
  return (
    <View className="flex-row items-center gap-3 rounded-botao border border-medio p-3" accessibilityRole="alert">
      <Icone nome="alert-outline" cor="medio" />
      <Texto className="flex-1">{texto}</Texto>
    </View>
  );
}
