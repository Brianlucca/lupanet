import { useState } from 'react';
import { View } from 'react-native';

import { cleanName, NAME_MAX, SPEED_FIELDS } from '@/features/velocidade/lib/speed';
import { average, highest } from '@/features/velocidade/lib/speedStats';
import type { SpeedTest } from '@/types';
import { Botao } from '@/ui/Botao';
import { Campo } from '@/ui/Campo';
import { dataHora, nomeRede } from '@/ui/formato';
import { Texto } from '@/ui/Texto';

import { Barra } from './Barra';
import { IconeMetrica, medida, METRICAS } from './metricas';

interface Props {
  teste: SpeedTest;
  todos: SpeedTest[];
  aoRenomear: (nome: string) => void;
  aoApagar: () => void;
}

export function DetalheVelocidade({ teste, todos, aoRenomear, aoApagar }: Props) {
  const [nome, setNome] = useState(teste.name ?? '');
  const mudou = cleanName(nome) !== (teste.name ?? '');
  return (
    <View className="gap-4 border-t border-borda p-4">
      {SPEED_FIELDS.map((campo) => {
        const valor = teste[campo];
        const media = average(todos, campo);
        return (
          <View key={campo} accessible className="gap-1">
            <View className="flex-row items-center gap-2">
              <IconeMetrica campo={campo} />
              <Texto className="flex-1">{METRICAS[campo].nome}</Texto>
              <Texto className="font-semibold">{valor === null ? 'não medido' : medida(campo, valor)}</Texto>
            </View>
            {valor !== null && <Barra campo={campo} valor={valor} maximo={highest(todos, [campo])} />}
            {media !== null && <Texto tipo="apoio">{`Média dos seus testes: ${medida(campo, media)}`}</Texto>}
          </View>
        );
      })}
      <Texto tipo="apoio">
        Ping é quanto a internet demora a responder. Bufferbloat é o atraso extra quando ela está ocupada. Nos dois,
        quanto menor, melhor.
      </Texto>
      <Texto tipo="apoio">
        {[`Site: ${teste.site}`, `Rede: ${teste.ssid ? nomeRede(teste.ssid) : 'não identificada'}`, dataHora(teste.timestamp)].join('\n')}
      </Texto>
      <Campo rotulo="Nome: de quem é ou onde foi" value={nome} onChangeText={setNome} maxLength={NAME_MAX} />
      <Botao titulo="Salvar nome" desativado={!mudou} aoTocar={() => aoRenomear(nome)} />
      <Botao titulo="Apagar teste" variante="perigo" aoTocar={aoApagar} />
    </View>
  );
}
