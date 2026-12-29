import { View } from 'react-native';

import { Icone, type NomeIcone } from './Icone';
import { textoTom, type Qualidade, type Tom } from './qualidade';
import { Texto } from './Texto';

const icones: Record<Tom, NomeIcone> = {
  bom: 'check-circle-outline',
  medio: 'alert-outline',
  ruim: 'close-circle-outline',
};

export function Selo({ palavra, tom }: Qualidade) {
  return (
    <View className="flex-row items-center gap-1">
      <Icone nome={icones[tom]} cor={tom} tamanho={18} />
      <Texto className={`shrink font-semibold ${textoTom[tom]}`}>{palavra}</Texto>
    </View>
  );
}
