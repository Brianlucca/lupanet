import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { speedSummary } from '@/features/velocidade/lib/speed';
import { removeSpeedTest, renameSpeedTest } from '@/storage/speed';
import type { SpeedTest } from '@/types';
import { dataHora } from '@/ui/formato';
import { Icone } from '@/ui/Icone';
import { Texto } from '@/ui/Texto';

import { DetalheVelocidade } from './DetalheVelocidade';
import { Medida } from './metricas';

interface Props {
  testes: SpeedTest[];
  limite: number;
  aoMudar: () => void;
}

const falhou = () => Alert.alert('Não deu para alterar', 'Tente de novo.');

export function ListaVelocidade({ testes, limite, aoMudar }: Props) {
  const [aberto, setAberto] = useState<string | null>(null);
  const apagar = (id: string) =>
    Alert.alert('Apagar este teste?', 'Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => removeSpeedTest(id).then(aoMudar).catch(falhou) },
    ]);
  return testes.slice(0, limite).map((teste) => {
    const expandido = aberto === teste.id;
    const titulo = teste.name || teste.site;
    const quando = [teste.name && teste.site, dataHora(teste.timestamp)].filter(Boolean).join(', ');
    return (
      <View key={teste.id} className="rounded-cartao border border-borda bg-superficie">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: expandido }}
          accessibilityLabel={`${titulo}, ${quando}. ${speedSummary(teste)}`}
          className="flex-row items-center gap-3 p-4 active:opacity-70"
          onPress={() => setAberto(expandido ? null : teste.id)}>
          <View className="flex-1 gap-2">
            <View>
              <Texto className="font-semibold">{titulo}</Texto>
              <Texto tipo="apoio">{quando}</Texto>
            </View>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1">
              <Medida campo="download" valor={teste.download} />
              <Medida campo="upload" valor={teste.upload} />
              <Medida campo="ping" valor={teste.ping} />
              {teste.bufferbloat !== null && <Medida campo="bufferbloat" valor={teste.bufferbloat} />}
            </View>
          </View>
          <Icone nome={expandido ? 'chevron-up' : 'chevron-down'} />
        </Pressable>
        {expandido && (
          <DetalheVelocidade
            teste={teste}
            todos={testes}
            aoRenomear={(nome) => renameSpeedTest(teste.id, nome).then(aoMudar).catch(falhou)}
            aoApagar={() => apagar(teste.id)}
          />
        )}
      </View>
    );
  });
}
