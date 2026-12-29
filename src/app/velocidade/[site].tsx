import Wifi from '@wifi';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { useSalvarVelocidade } from '@/features/velocidade/hooks/useSalvarVelocidade';
import { loadScripts } from '@/features/velocidade/lib/speedScripts';
import { FormVelocidade } from '@/features/velocidade/ui/FormVelocidade';
import { sites } from '@/features/velocidade/ui/sitesVelocidade';
import { Botao } from '@/ui/Botao';
import { Estado } from '@/ui/Estado';
import { Icone } from '@/ui/Icone';

const permitido = ({ url }: { url: string }) => url.startsWith('https://') || url === 'about:blank';

function Fechar() {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Fechar"
      className="h-12 w-12 items-center justify-center active:opacity-70"
      onPress={() => router.back()}>
      <Icone nome="close" cor="texto" />
    </Pressable>
  );
}

export default function Site() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { site: id } = useLocalSearchParams<{ site: string }>();
  const site = sites.find((s) => s.id === id);
  const [falhou, setFalhou] = useState(false);
  const { web, leitura, pedir, receber, salvar, cancelar } = useSalvarVelocidade(site);
  useEffect(
    () => () => {
      Wifi.clearWebData?.().catch(() => {});
    },
    [],
  );
  return (
    <View className="flex-1 bg-fundo" style={{ paddingBottom: bottom }}>
      <Stack.Screen options={{ title: site?.nome ?? 'Velocidade', headerRight: () => <Fechar /> }} />
      {!site || falhou ? (
        <View className="p-4">
          <Estado
            icone="web-off"
            titulo="Não deu para abrir o site"
            frase="Confira a internet e tente outro site."
            botao="Voltar"
            aoTocar={() => router.back()}
          />
        </View>
      ) : (
        <>
          <WebView
            ref={web}
            source={{ uri: site.url }}
            startInLoadingState
            onError={() => setFalhou(true)}
            injectedJavaScript={loadScripts[site.id]}
            onMessage={receber}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={permitido}
          />
          <View className="border-t border-borda px-4 py-2">
            <Botao titulo="Salvar resultado" aoTocar={pedir} />
          </View>
        </>
      )}
      {leitura && <FormVelocidade leitura={leitura} aoSalvar={salvar} aoCancelar={cancelar} />}
    </View>
  );
}
