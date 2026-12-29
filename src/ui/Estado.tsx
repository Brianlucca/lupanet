import { View } from 'react-native';

import { Botao } from './Botao';
import { Icone, type NomeIcone } from './Icone';
import { Texto } from './Texto';

interface Props {
  icone: NomeIcone;
  titulo: string;
  frase: string;
  botao?: string;
  aoTocar?: () => void;
}

export function Estado({ icone, titulo, frase, botao, aoTocar }: Props) {
  return (
    <View className="items-center gap-3 rounded-cartao border border-borda bg-superficie p-6">
      <Icone nome={icone} tamanho={48} />
      <Texto tipo="secao" className="text-center">
        {titulo}
      </Texto>
      <Texto tipo="apoio" className="text-center">
        {frase}
      </Texto>
      {botao && aoTocar && (
        <View className="self-stretch">
          <Botao titulo={botao} aoTocar={aoTocar} />
        </View>
      )}
    </View>
  );
}
