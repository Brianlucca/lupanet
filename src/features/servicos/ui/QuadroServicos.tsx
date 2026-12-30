import { wifiDisponivel } from '@wifi';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { useCores } from '@/ui/cores';
import { Esqueleto } from '@/ui/Esqueleto';
import { horaMinuto, milissegundos } from '@/ui/formato';
import { Icone } from '@/ui/Icone';
import { textoTom } from '@/ui/qualidade';
import { Texto } from '@/ui/Texto';

import { useServicos } from '../hooks/ServicosProvider';
import { ROTEADOR, type Servico } from '../lib/catalog';
import { useDiagnostico } from '../hooks/useDiagnostico';
import { estadoDe, type Amostra } from '../lib/status';
import { ICONES_DIAGNOSTICO } from './diagnosticos';
import { ESTADOS } from './estados';
import { SeloServico } from './SeloServico';

interface Linha {
  servico: Servico;
  amostra: Amostra | null;
  testando: boolean;
  motivo?: string;
}

function Item({ servico, amostra, testando, motivo }: Linha) {
  const router = useRouter();
  const cores = useCores();
  const estado = amostra && !testando ? ESTADOS[estadoDe(amostra.ms, servico.url === null)] : null;
  const tempo = estado && amostra!.ms !== null ? milissegundos(amostra!.ms) : '';
  const texto = testando ? 'Testando' : (estado?.palavra ?? motivo ?? 'Não testado');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${servico.nome}: ${texto} ${tempo}. Ver detalhes`}
      onPress={() => router.push({ pathname: '/servico/[id]', params: { id: servico.id } })}
      className={`min-h-16 flex-row items-center gap-3 rounded-cartao border bg-superficie py-3 pl-3 pr-2 active:opacity-70 ${
        estado && estado.tom !== 'bom' ? molduras[estado.tom] : 'border-borda'
      }`}>
      <SeloServico servico={servico} />
      <View className="flex-1 gap-1">
        <Texto className="font-semibold">{servico.nome}</Texto>
        <View className="flex-row items-center gap-2">
          {testando && <ActivityIndicator size="small" color={cores.primaria} />}
          {estado && <Icone nome={estado.icone} cor={estado.tom} tamanho={18} />}
          <Texto tipo="apoio" className={`flex-1 ${estado ? `font-semibold ${textoTom[estado.tom]}` : ''}`}>
            {texto}
            {!!tempo && <Texto tipo="apoio">{` · ${tempo}`}</Texto>}
          </Texto>
        </View>
      </View>
      <Icone nome="chevron-right" cor="primaria" />
    </Pressable>
  );
}

const molduras = { bom: 'border-bom', medio: 'border-medio', ruim: 'border-ruim' };

export function QuadroServicos() {
  const router = useRouter();
  const cores = useCores();
  const { ocultos, visiveis, mostraRoteador, gateway, atual, testando, roteador, testandoRoteador, ocupado, mudouRede, atualizar } =
    useServicos();
  const diagnostico = useDiagnostico();
  if (!ocultos) return <Esqueleto />;

  const quando = Math.max(0, ...visiveis.map((s) => atual[s.id]?.t ?? 0), roteador?.t ?? 0);
  const motivoRoteador = !wifiDisponivel ? 'Só no app instalado' : !gateway ? 'Sem acesso ao Wi-Fi' : undefined;
  const temItens = mostraRoteador || visiveis.length > 0;

  return (
    <>
      {ocupado && (
        <View className="min-h-16 flex-row items-center gap-3 rounded-cartao border-2 border-borda bg-superficie p-4" accessible>
          <ActivityIndicator color={cores.primaria} />
          <Texto className="flex-1 font-semibold">Testando os serviços...</Texto>
        </View>
      )}
      {mudouRede && !ocupado && <Aviso texto="Você mudou de rede. Toque em Atualizar para testar de novo." />}
      {diagnostico && (
        <View
          className={`flex-row items-center gap-3 rounded-cartao border-2 bg-superficie p-4 ${molduras[diagnostico.tom]}`}
          accessible
          accessibilityLiveRegion="polite">
          <Icone nome={ICONES_DIAGNOSTICO[diagnostico.tom]} cor={diagnostico.tom} tamanho={32} />
          <View className="flex-1 gap-1">
            <Texto tipo="secao">{diagnostico.titulo}</Texto>
            <Texto tipo="apoio">{diagnostico.frase}</Texto>
          </View>
        </View>
      )}
      <View className="gap-2">
        <Botao titulo={ocupado ? 'Testando...' : 'Atualizar'} aoTocar={atualizar} desativado={ocupado} />
        {!!quando && <Texto tipo="apoio" className="text-center">{`Testado às ${horaMinuto(quando)}.`}</Texto>}
      </View>
      {temItens ? (
        <View className="gap-3">
          <View className="flex-row items-center gap-2" accessible>
            <Icone nome="gesture-tap" cor="primaria" tamanho={20} />
            <Texto className="flex-1">Toque em um serviço para ver os detalhes.</Texto>
          </View>
          {mostraRoteador && (
            <Item servico={ROTEADOR} amostra={roteador} testando={testandoRoteador} motivo={motivoRoteador} />
          )}
          {visiveis.map((s) => (
            <Item key={s.id} servico={s} amostra={atual[s.id] ?? null} testando={testando.includes(s.id)} />
          ))}
        </View>
      ) : (
        <Texto tipo="apoio">Nenhum serviço escolhido.</Texto>
      )}
      <Botao titulo="Escolher serviços" variante="secundario" aoTocar={() => router.push('/servicos')} />
      <Texto tipo="apoio">Vale para a sua rede agora; não indica queda geral.</Texto>
    </>
  );
}
