import { Pressable, Text, View } from 'react-native';

interface Props<T extends string> {
  opcoes: { valor: T; nome: string }[];
  valor: T;
  aoMudar: (valor: T) => void;
}

export function Segmentado<T extends string>({ opcoes, valor, aoMudar }: Props<T>) {
  return (
    <View className="flex-row gap-1 rounded-botao border border-borda bg-superficie p-1">
      {opcoes.map((opcao) => {
        const ativa = opcao.valor === valor;
        return (
          <Pressable
            key={opcao.valor}
            accessibilityRole="button"
            accessibilityState={{ selected: ativa }}
            onPress={() => aoMudar(opcao.valor)}
            className={`min-h-12 flex-1 items-center justify-center rounded-lg px-2 py-2 ${ativa ? 'bg-primaria' : ''}`}>
            <Text className={`text-center text-corpo font-semibold ${ativa ? 'text-sobre-primaria' : 'text-texto'}`}>
              {opcao.nome}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
