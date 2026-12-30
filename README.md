<p align="center"><img src="assets/icon.png" width="128" alt="LupaNet icon: a magnifying glass with Wi-Fi waves inside"></p>

# LupaNet

**Diagnóstico de Wi-Fi grátis para Android: entenda por que a internet está ruim em casa.**

## Recursos

- Sinal em dBm ao vivo e perda de sinal
- Gráfico de canais, melhor canal e melhor banda
- Interferência de outras redes, com recomendação
- Teste por cômodo e melhor lugar para o roteador
- Serviços online: latência de sites populares, bancos e roteador, com diagnóstico e histórico
- Ping, jitter, perda de pacotes e traceroute para qualquer site ou IP, e teste de DNS
- Nota da rede, segurança e "minha internet aguenta?"
- Testes de velocidade em sites à escolha, com histórico
- Aparelhos na rede, QR Code do Wi-Fi e relatório em PDF
- Aviso de versão nova e atualização por dentro do app

## Limites do Android

São 4 buscas de redes a cada 2 minutos, a localização precisa estar ligada, a interferência considera só outras redes Wi-Fi e a lista de aparelhos pode vir incompleta.

## Privacidade

Sem conta. Histórico e medições ficam só no aparelho. Ao abrir o app, e no botão Atualizar de Serviços online, o app faz um pedido HTTPS leve a cada site escolhido (Google, WhatsApp, Instagram, YouTube, Netflix, Facebook, X, TikTok, Telegram, Discord, Spotify, bancos brasileiros e gov.br) para medir a latência. O resultado vale só para a rede atual. Para avisar de versão nova, o app consulta a última release deste repositório no GitHub, sem enviar medições.

## Atualização

O app compara a própria versão com a tag da última release (`vX.Y.Z`) e baixa o asset `lupanet.apk`. O Android pede permissão para instalar apps dessa origem e só atualiza com APK assinado com a mesma chave. Cada release precisa subir `version` e `versionCode` no `app.json`. Também dá para buscar em Mais > Sobre e privacidade > Procurar atualização.

## Estrutura

- `src/app`: rotas (expo-router).
- `src/features/<funcionalidade>`: velocidade, wifi, canais, nota, relatorio, atualizacao, servicos e ping, cada uma com `hooks`, `lib`, `ui` ou `storage`.
- `src/ui`, `src/lib`, `src/hooks`, `src/storage`, `src/types`: o que é compartilhado.
- `modules/wifi`: módulo nativo Android.

Entre pastas os imports usam `@/`; na mesma pasta, `./`. Testes ficam ao lado do código.

## Desenvolvimento

```
npm ci
npm test
npx expo run:android
```

O módulo de Wi-Fi é nativo: no Expo Go as telas que dependem dele não funcionam.

No Windows, se o build falhar com `ninja: error: mkdir`, use o CMake 3.31.6 (`cmake.dir` em `android/local.properties` e a variável `CMAKE_VERSION`).
