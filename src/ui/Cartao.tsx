import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Texto } from './Texto';

export function Cartao({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <View className="gap-2 rounded-cartao border border-borda bg-superficie p-4">
      {titulo && (
        <Texto tipo="secao" accessibilityRole="header">
          {titulo}
        </Texto>
      )}
      {children}
    </View>
  );
}
