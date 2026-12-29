import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCores } from '@/ui/cores';
import { Icone, type NomeIcone } from '@/ui/Icone';

const abas: { nome: string; titulo: string; icone: NomeIcone }[] = [
  { nome: 'index', titulo: 'Início', icone: 'home-outline' },
  { nome: 'sinal', titulo: 'Sinal', icone: 'wifi' },
  { nome: 'canais', titulo: 'Canais', icone: 'chart-bell-curve' },
  { nome: 'testes', titulo: 'Testes', icone: 'speedometer' },
  { nome: 'mais', titulo: 'Mais', icone: 'dots-horizontal' },
];

export default function Abas() {
  const cores = useCores();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: { height: 64 + bottom, paddingTop: 4 },
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoSuave,
      }}>
      {abas.map((aba) => (
        <Tabs.Screen
          key={aba.nome}
          name={aba.nome}
          options={{
            title: aba.titulo,
            tabBarLabel: ({ color }) => (
              <Text className="text-apoio" style={{ color }} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {aba.titulo}
              </Text>
            ),
            tabBarIcon: ({ focused }) => <Icone nome={aba.icone} cor={focused ? 'primaria' : 'textoSuave'} />,
          }}
        />
      ))}
    </Tabs>
  );
}
