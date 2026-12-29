<p align="center"><img src="assets/icon.png" width="128" alt="LupaNet icon: a magnifying glass with Wi-Fi waves inside"></p>

# LupaNet

**Diagnóstico de Wi-Fi grátis para Android: entenda por que a internet está ruim em casa.**

## Recursos

- Sinal em dBm ao vivo e perda de sinal
- Gráfico de canais, melhor canal e melhor banda
- Interferência de outras redes, com recomendação
- Teste por cômodo e melhor lugar para o roteador
- Ping, jitter, perda de pacotes e DNS
- Nota da rede, segurança e "minha internet aguenta?"
- Testes de velocidade em sites à escolha, com histórico
- Aparelhos na rede, QR Code do Wi-Fi e relatório em PDF

## Limites do Android

São 4 buscas de redes a cada 2 minutos, a localização precisa estar ligada, a interferência considera só outras redes Wi-Fi e a lista de aparelhos pode vir incompleta.

## Privacidade

Sem conta. Histórico e medições ficam só no aparelho.

## Desenvolvimento

```
npm ci
npm test
npx expo run:android
```

O módulo de Wi-Fi é nativo: no Expo Go as telas que dependem dele não funcionam.

No Windows, se o build falhar com `ninja: error: mkdir`, use o CMake 3.31.6 (`cmake.dir` em `android/local.properties` e a variável `CMAKE_VERSION`).
