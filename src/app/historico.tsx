import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { GraficosVelocidade } from '@/features/velocidade/ui/GraficosVelocidade';
import { ListaVelocidade } from '@/features/velocidade/ui/ListaVelocidade';
import { useGuardado } from '@/hooks/useGuardado';
import { clearHistory, listHistory } from '@/storage/history';
import { listSpeedTests } from '@/storage/speed';
import type { HistoryEntry } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { Estado } from '@/ui/Estado';
import { dataHora, nomeRede } from '@/ui/formato';
import { GraficoLinha } from '@/ui/GraficoLinha';
import { ItemLista } from '@/ui/ItemLista';
import { iconeSinal, qualidadeSinal } from '@/ui/qualidade';
import { Segmentado } from '@/ui/Segmentado';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function Graficos({ recentes }: { recentes: HistoryEntry[] }) {
  const emOrdem = [...recentes].reverse();
  return (
    <>
      <Cartao titulo="Nota">
        <GraficoLinha
          valores={emOrdem.map((r) => r.score)}
          min={0}
          max={100}
          unidade=""
          rotulo={`Evolução da nota. Última: ${recentes[0].score ?? 'sem nota'}.`}
        />
      </Cartao>
      <Cartao titulo="Sinal">
        <GraficoLinha
          valores={emOrdem.map((r) => r.rssi)}
          min={-100}
          max={-30}
          unidade="dBm"
          rotulo={`Evolução do sinal. Último: ${recentes[0].rssi} dBm.`}
        />
      </Cartao>
    </>
  );
}

function Velocidades() {
  const router = useRouter();
  const { dados, erro, recarregar } = useGuardado(listSpeedTests);
  if (erro) return <Aviso texto="Não deu para ler os testes de velocidade." />;
  if (!dados) return <Esqueleto />;
  if (!dados.length) {
    return (
      <Estado
        icone="speedometer"
        titulo="Nenhum teste de velocidade"
        frase="Faça um teste em um dos sites e toque em Salvar resultado. Ele aparece aqui com gráficos."
        botao="Testar velocidade"
        aoTocar={() => router.push('/velocidade')}
      />
    );
  }
  return (
    <>
      <GraficosVelocidade testes={dados} />
      <Texto tipo="apoio">Toque em um teste para ver os detalhes ou dar um nome.</Texto>
      <ListaVelocidade testes={dados} limite={50} aoMudar={recarregar} />
    </>
  );
}

function SuaRede() {
  const { dados, erro, recarregar } = useGuardado(listHistory);
  const limpar = () =>
    Alert.alert('Apagar leituras da rede?', 'Os testes de velocidade continuam salvos. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => clearHistory().then(recarregar) },
    ]);
  return (
    <>
      {erro && <Aviso texto="Não deu para ler o histórico." />}
      {!dados && !erro && <Esqueleto />}
      {dados?.length === 0 && (
        <Estado icone="history" titulo="Sem leituras da rede" frase="Toque em Verificar minha rede no Início para criar o primeiro registro." />
      )}
      {!!dados?.length && (
        <>
          <Graficos recentes={dados} />
          {dados.slice(0, 50).map((r) => (
            <ItemLista
              key={r.id}
              icone={iconeSinal(r.rssi)}
              cor={qualidadeSinal(r.rssi).tom}
              titulo={`${nomeRede(r.ssid)}: ${r.rssi} dBm, ${qualidadeSinal(r.rssi).palavra}`}
              detalhe={[dataHora(r.timestamp), r.score !== null && `nota ${r.score}`].filter(Boolean).join(', ')}
            />
          ))}
          <Botao titulo="Apagar leituras da rede" variante="perigo" aoTocar={limpar} />
        </>
      )}
    </>
  );
}

type Aba = 'velocidade' | 'rede';

export default function Historico() {
  const [aba, setAba] = useState<Aba>('velocidade');
  return (
    <Tela>
      <Segmentado
        opcoes={[
          { valor: 'velocidade', nome: 'Velocidade' },
          { valor: 'rede', nome: 'Sua rede' },
        ]}
        valor={aba}
        aoMudar={setAba}
      />
      {aba === 'velocidade' ? <Velocidades /> : <SuaRede />}
    </Tela>
  );
}
