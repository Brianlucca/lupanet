import { Pressable } from 'react-native';

import { useServicos } from '@/features/servicos/hooks/ServicosProvider';
import { TODOS } from '@/features/servicos/lib/catalog';
import { SeloServico } from '@/features/servicos/ui/SeloServico';
import { Botao } from '@/ui/Botao';
import { Esqueleto } from '@/ui/Esqueleto';
import { Icone } from '@/ui/Icone';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

export default function Servicos() {
  const { ocultos, alternar, mostrarTodos } = useServicos();
  return (
    <Tela>
      <Texto>Marque o que deve aparecer em Serviços online. Toque em Atualizar naquela tela para testar os novos.</Texto>
      {!ocultos && <Esqueleto />}
      {ocultos &&
        TODOS.map((servico) => {
          const marcado = !ocultos.includes(servico.id);
          return (
            <Pressable
              key={servico.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: marcado }}
              accessibilityLabel={servico.nome}
              onPress={() => alternar(servico.id)}
              className="min-h-14 flex-row items-center gap-3 rounded-cartao border border-borda bg-superficie px-4 py-2 active:opacity-70">
              <SeloServico servico={servico} />
              <Texto className="flex-1 font-semibold">{servico.nome}</Texto>
              <Icone
                nome={marcado ? 'checkbox-marked' : 'checkbox-blank-outline'}
                cor={marcado ? 'primaria' : 'textoSuave'}
                tamanho={28}
              />
            </Pressable>
          );
        })}
      {!!ocultos?.length && <Botao titulo="Mostrar todos" variante="secundario" aoTocar={mostrarTodos} />}
    </Tela>
  );
}
