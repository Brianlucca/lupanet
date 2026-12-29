import type { ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { useCores } from './cores';
import { Texto } from './Texto';

export function Campo({ rotulo, icone, ...props }: TextInputProps & { rotulo: string; icone?: ReactNode }) {
  const cores = useCores();
  return (
    <View className="gap-1">
      <View className="flex-row items-center gap-2">
        {icone}
        <Texto tipo="apoio" className="shrink">
          {rotulo}
        </Texto>
      </View>
      <TextInput
        accessibilityLabel={rotulo}
        placeholderTextColor={cores.textoSuave}
        className="min-h-12 rounded-botao border border-borda bg-superficie px-3 py-2 text-corpo text-texto"
        {...props}
      />
    </View>
  );
}
