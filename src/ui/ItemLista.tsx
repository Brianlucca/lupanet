import { Pressable, View } from 'react-native';

import { Icone, type CorIcone, type NomeIcone } from './Icone';
import { Texto } from './Texto';

interface Props {
  titulo: string;
  detalhe?: string;
  icone?: NomeIcone;
  cor?: CorIcone;
  aoTocar?: () => void;
}

export function ItemLista({ titulo, detalhe, icone, cor = 'primaria', aoTocar }: Props) {
  const classe = 'min-h-14 flex-row items-center gap-3 rounded-cartao border border-borda bg-superficie px-4 py-3';
  const conteudo = (
    <>
      {icone && <Icone nome={icone} cor={cor} />}
      <View className="flex-1">
        <Texto className="font-semibold">{titulo}</Texto>
        {!!detalhe && <Texto tipo="apoio">{detalhe}</Texto>}
      </View>
      {aoTocar && <Icone nome="chevron-right" />}
    </>
  );
  if (!aoTocar) {
    return (
      <View accessible className={classe}>
        {conteudo}
      </View>
    );
  }
  return (
    <Pressable accessibilityRole="button" onPress={aoTocar} className={`${classe} active:opacity-70`}>
      {conteudo}
    </Pressable>
  );
}
