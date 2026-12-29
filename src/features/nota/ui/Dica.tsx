import { useRouter, type Href } from 'expo-router';
import { View } from 'react-native';

import type { Tip } from '@/types';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Icone } from '@/ui/Icone';
import { Texto } from '@/ui/Texto';

export function Dica({ dica }: { dica: Tip }) {
  const router = useRouter();
  const destino = dica.screen;
  return (
    <Cartao>
      <View className="flex-row items-start gap-2">
        <Icone nome="lightbulb-on-outline" cor="medio" />
        <Texto tipo="secao" className="flex-1" accessibilityRole="header">
          {dica.problem}
        </Texto>
      </View>
      <Texto>{dica.action}</Texto>
      {destino && <Botao titulo="Ver" rotulo={`Ver: ${dica.problem}`} variante="secundario" aoTocar={() => router.push(`/${destino}` as Href)} />}
    </Cartao>
  );
}
