import { Pressable, Text } from 'react-native';

interface Props {
  titulo: string;
  aoTocar: () => void;
  variante?: 'primario' | 'secundario' | 'perigo';
  desativado?: boolean;
  rotulo?: string;
}

export function Botao({ titulo, aoTocar, variante = 'primario', desativado = false, rotulo }: Props) {
  const primario = variante === 'primario';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desativado }}
      disabled={desativado}
      onPress={aoTocar}
      className={`min-h-12 items-center justify-center rounded-botao px-4 py-2 active:opacity-70 ${
        primario ? 'bg-primaria' : `border bg-superficie ${variante === 'perigo' ? 'border-ruim' : 'border-borda'}`
      } ${desativado ? 'opacity-50' : ''}`}>
      <Text className={`text-center text-corpo font-semibold ${primario ? 'text-sobre-primaria' : variante === 'perigo' ? 'text-ruim' : 'text-primaria'}`}>
        {titulo}
      </Text>
    </Pressable>
  );
}
