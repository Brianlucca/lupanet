import { useKeepAwake } from 'expo-keep-awake';
import { Alert } from 'react-native';

import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { useGuardado } from '@/hooks/useGuardado';
import { AMOSTRAS, useMedicaoRoteador } from '@/hooks/useMedicaoRoteador';
import { averageRssi, compareSamples } from '@/lib/compare';
import { clearRouterTest, getRouterTest } from '@/storage/router';
import type { ComparisonVerdict, SignalSample } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import type { Qualidade } from '@/ui/qualidade';
import { Selo } from '@/ui/Selo';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

const resultados: Record<ComparisonVerdict, Qualidade> = {
  melhor: { palavra: 'Melhorou', tom: 'bom' },
  igual: { palavra: 'Ficou igual', tom: 'medio' },
  pior: { palavra: 'Piorou', tom: 'ruim' },
};

function Comparacao({ antes, depois }: { antes: SignalSample[]; depois: SignalSample[] }) {
  const { deltaDb, verdict } = compareSamples(antes, depois);
  return (
    <Cartao titulo="Resultado">
      <Selo {...resultados[verdict]} />
      <Texto>{`Diferença: ${deltaDb > 0 ? '+' : ''}${deltaDb} dB`}</Texto>
      <Texto tipo="apoio">dB mede a diferença de sinal. Positivo é mais forte que antes.</Texto>
    </Cartao>
  );
}

function Medicao() {
  useKeepAwake();
  const { dados, erro, recarregar } = useGuardado(getRouterTest);
  const { medindo, progresso, semSinal, medir, cancelar } = useMedicaoRoteador(recarregar);
  if (erro) return <Aviso texto="Não deu para ler as medições salvas." />;
  if (!dados) return <Esqueleto />;
  const { before, after } = dados;
  const recomecar = () =>
    Alert.alert('Recomeçar?', 'As medições Antes e Depois serão apagadas.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Recomeçar', style: 'destructive', onPress: () => clearRouterTest().then(recarregar) },
    ]);
  return (
    <>
      <Cartao titulo="Como fazer">
        <Texto>1. Fique onde você mais usa a internet e toque em Medir Antes.</Texto>
        <Texto>2. Mova o roteador e espere o celular reconectar.</Texto>
        <Texto>3. Volte ao mesmo lugar e toque em Medir Depois.</Texto>
      </Cartao>
      {medindo ? (
        <Cartao titulo={`Medindo... ${progresso} de ${AMOSTRAS}`}>
          <Texto>Fique parado com o celular.</Texto>
          <Botao titulo="Cancelar" variante="secundario" aoTocar={cancelar} />
        </Cartao>
      ) : (
        <Botao titulo={before ? 'Medir Depois' : 'Medir Antes'} aoTocar={() => medir(before ? 'after' : 'before')} />
      )}
      {semSinal && (
        <Aviso texto="A medição ficou toda sem sinal e não foi salva. Chegue mais perto do roteador e meça de novo." />
      )}
      {before && (
        <Cartao titulo="Medições">
          <Texto>{`Antes: ${Math.round(averageRssi(before))} dBm em média`}</Texto>
          {after && <Texto>{`Depois: ${Math.round(averageRssi(after))} dBm em média`}</Texto>}
        </Cartao>
      )}
      {before && after && <Comparacao antes={before} depois={after} />}
      {before && !medindo && (
        <Botao titulo="Recomeçar" variante="secundario" aoTocar={recomecar} />
      )}
    </>
  );
}

export default function Roteador() {
  return (
    <Tela>
      <Requisitos conectado={false}>
        <Medicao />
      </Requisitos>
    </Tela>
  );
}
