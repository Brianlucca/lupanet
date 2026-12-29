import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';

import { Aviso } from './Aviso';
import { Logo } from './Marca';
import { Texto } from './Texto';

export function Tela({ titulo, marca = false, children }: { titulo?: string; marca?: boolean; children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  const { semInternet } = useWifi();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={titulo ? 0 : top + 56}
      className="flex-1 bg-fundo"
      style={{ paddingTop: titulo ? top : 0 }}>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: 16, paddingBottom: titulo ? 24 : bottom + 24 }}>
        <View className="gap-4 px-4">
          {titulo && (
            <View className="flex-row items-center gap-3">
              {marca && <Logo />}
              <Texto tipo="titulo" className="flex-1" accessibilityRole="header">
                {titulo}
              </Texto>
            </View>
          )}
          {semInternet && <Aviso texto="Conectado ao Wi-Fi, mas sem internet. Testes que dependem dela vão falhar." />}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
