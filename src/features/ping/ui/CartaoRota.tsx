import { View } from 'react-native';

import { useCores } from '@/ui/cores';
import { Cartao } from '@/ui/Cartao';
import { milissegundos } from '@/ui/formato';
import { Icone } from '@/ui/Icone';
import { Texto } from '@/ui/Texto';

import type { Rota } from '../hooks/useRota';

export function CartaoRota({ rota, tracando }: { rota: Rota; tracando: boolean }) {
  const cores = useCores();
  const maximo = Math.max(1, ...rota.saltos.map((s) => s.ms ?? 0));
  const chegou = rota.saltos.some((s) => s.reached);
  const nenhum = rota.saltos.every((s) => s.ip === null);
  return (
    <Cartao titulo={`Caminho até ${rota.host}`}>
      <Texto tipo="apoio">{`IP ${rota.ip}`}</Texto>
      {rota.saltos.map((salto) => {
        const texto = salto.ip ?? 'sem resposta';
        const tempo = salto.ip ? (salto.ms === null ? 'sem tempo' : milissegundos(salto.ms)) : '';
        return (
          <View key={salto.numero} className="gap-1" accessible accessibilityLabel={`Salto ${salto.numero}: ${texto} ${tempo}`}>
            <View className="flex-row items-center gap-2">
              <Texto tipo="apoio" className="w-6 text-right">
                {salto.numero}
              </Texto>
              {salto.reached && <Icone nome="flag-checkered" cor="bom" tamanho={16} />}
              <Texto className={`flex-1 ${salto.ip ? '' : 'text-texto-suave'}`} selectable>
                {texto}
              </Texto>
              <Texto className="font-semibold">{tempo}</Texto>
            </View>
            {salto.ms !== null && (
              <View className="ml-8 h-2 overflow-hidden rounded bg-borda">
                <View
                  className="h-2 rounded"
                  style={{
                    width: `${Math.max(3, (salto.ms / maximo) * 100)}%`,
                    backgroundColor: cores.series[(salto.numero - 1) % cores.series.length],
                  }}
                />
              </View>
            )}
          </View>
        );
      })}
      {tracando && <Texto tipo="apoio">{`Testando o salto ${rota.saltos.length + 1}...`}</Texto>}
      {!tracando && chegou && <Texto>{`Chegou ao destino em ${rota.saltos.length} saltos.`}</Texto>}
      {!tracando && !chegou && !!rota.saltos.length && (
        <Texto>
          {nenhum
            ? 'Nenhum salto respondeu. Esta rede ou este aparelho não deixa traçar o caminho.'
            : 'O caminho não chegou ao destino. Muitos sites e roteadores não respondem a esse tipo de teste.'}
        </Texto>
      )}
      <Texto tipo="apoio">
        Cada salto é um roteador no caminho. Um salto sem resposta não é, sozinho, um problema.
      </Texto>
    </Cartao>
  );
}
