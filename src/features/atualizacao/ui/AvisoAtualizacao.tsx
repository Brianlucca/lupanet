import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { installUpdate, openInBrowser, useInstall, useUpdate, type Install, type Update } from '@/features/atualizacao/hooks/useAtualizacao';
import { Botao } from '@/ui/Botao';
import { Icone } from '@/ui/Icone';
import { Texto } from '@/ui/Texto';

function mensagem(update: Update, install: Install): string {
  switch (install.status) {
    case 'downloading':
      return install.percent === null ? 'Baixando...' : `Baixando... ${install.percent}%`;
    case 'ready':
      return `Versão ${update.version} pronta para instalar`;
    case 'failed':
      return 'Não deu para atualizar';
    default:
      return `Tem versão nova (${update.version})`;
  }
}

const ACOES = { idle: 'Atualizar', ready: 'Instalar', failed: 'Tentar de novo', downloading: null };

export function AvisoAtualizacao() {
  const update = useUpdate();
  const install = useInstall();
  const [bloqueado, setBloqueado] = useState(false);
  if (!update) return null;

  const texto = bloqueado ? 'Não deu para abrir o download' : mensagem(update, install);
  const acao = ACOES[install.status];

  return (
    <View className="gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={acao ? `${texto}. ${acao}` : texto}
        accessibilityState={{ busy: !acao, disabled: !acao }}
        disabled={!acao}
        onPress={() => {
          setBloqueado(false);
          installUpdate(update).catch(() => setBloqueado(true));
        }}
        className="min-h-14 flex-row items-center gap-3 rounded-cartao border border-primaria bg-superficie px-4 py-3 active:opacity-70">
        <Icone nome="download" cor="primaria" />
        <Texto className="flex-1">{texto}</Texto>
        {acao && <Text className="text-corpo font-semibold text-primaria">{acao}</Text>}
      </Pressable>
      {install.status === 'failed' && Platform.OS === 'android' && (
        <Botao
          titulo="Baixar pelo navegador"
          variante="secundario"
          aoTocar={() => openInBrowser(update).catch(() => setBloqueado(true))}
        />
      )}
    </View>
  );
}
