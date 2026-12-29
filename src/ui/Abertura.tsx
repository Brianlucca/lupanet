import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { coresMarca } from './cores';
import { Marca, TAMANHO_MARCA, type ParteMarca } from './Marca';

SplashScreen.preventAutoHideAsync().catch(() => {});

const esconderSplash = () => SplashScreen.hideAsync().catch(() => {});

const PAUSA_PARADA = 1200;

const acendimento: [Exclude<ParteMarca, 'lupa'>, number][] = [
  ['ponto', 350],
  ['arcoMenor', 520],
  ['arcoMaior', 690],
];

const passos = [0, 0.25, 0.5, 0.75, 1];

export function Abertura() {
  const escuro = useColorScheme() !== 'light';
  const [fim, setFim] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const [busca] = useState(() => new Animated.Value(0));
  const [nome] = useState(() => new Animated.Value(0));
  const [saida] = useState(() => new Animated.Value(1));
  const [brilho] = useState(() => ({
    ponto: new Animated.Value(1),
    arcoMenor: new Animated.Value(1),
    arcoMaior: new Animated.Value(1),
  }));

  useEffect(() => {
    if (!visivel) return;
    let ativo = true;
    let espera: ReturnType<typeof setTimeout> | undefined;
    let animacao: Animated.CompositeAnimation | null = null;
    const tempo = (valor: Animated.Value, para: number, duracao: number, espera = 0) =>
      Animated.timing(valor, {
        toValue: para,
        duration: duracao,
        delay: espera,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduzir) => {
        if (!ativo) return;
        if (reduzir) {
          nome.setValue(1);
          espera = setTimeout(() => setFim(true), PAUSA_PARADA);
          return;
        }
        animacao = Animated.sequence([
          Animated.parallel([
            ...acendimento.map(([parte, inicio]) =>
              Animated.sequence([tempo(brilho[parte], 0.15, 150), tempo(brilho[parte], 1, 180, inicio - 150)]),
            ),
            tempo(busca, 1, 800, 150),
            tempo(nome, 1, 250, 750),
          ]),
          tempo(saida, 0, 250, 700),
        ]);
        animacao.start(({ finished }) => {
          if (finished) setFim(true);
        });
      });

    return () => {
      ativo = false;
      animacao?.stop();
      clearTimeout(espera);
    };
  }, [visivel, busca, nome, saida, brilho]);

  if (fim) return null;

  const mover = {
    transform: [
      { translateX: busca.interpolate({ inputRange: passos, outputRange: [0, -16, 12, 8, 0] }) },
      { translateY: busca.interpolate({ inputRange: passos, outputRange: [0, 8, -12, 8, 0] }) },
    ],
  };

  return (
    <Animated.View
      onLayout={() => esconderSplash().finally(() => setVisivel(true))}
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: escuro ? coresMarca.fundoEscuro : coresMarca.fundoClaro, opacity: saida },
      ]}>
      <StatusBar style="light" />
      <Pressable
        style={estilos.centro}
        onPress={() => setFim(true)}
        accessibilityRole="button"
        accessibilityLabel="Abrindo o LupaNet. Toque para pular">
        <Animated.View style={[estilos.marca, mover]}>
          <View style={estilos.camada}>
            <Marca parte="lupa" />
          </View>
          {acendimento.map(([parte]) => (
            <Animated.View key={parte} style={[estilos.camada, { opacity: brilho[parte] }]}>
              <Marca parte={parte} />
            </Animated.View>
          ))}
        </Animated.View>
        <Animated.View
          style={[
            estilos.nome,
            { opacity: nome, transform: [{ translateY: nome.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] },
          ]}>
          <Text style={estilos.texto}>LupaNet</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  marca: { width: TAMANHO_MARCA, height: TAMANHO_MARCA },
  camada: { position: 'absolute', top: 0, left: 0 },
  nome: { position: 'absolute', top: '50%', marginTop: 112, left: 16, right: 16, alignItems: 'center' },
  texto: { color: coresMarca.traco, fontSize: 28, fontWeight: '700' },
});
