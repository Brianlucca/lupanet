import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AvisoAtualizacao } from '@/features/atualizacao/ui/AvisoAtualizacao';
import { useNota } from '@/features/nota/hooks/useNota';
import { score } from '@/features/nota/lib/score';
import { AnelNota } from '@/features/nota/ui/AnelNota';
import { Dica } from '@/features/nota/ui/Dica';
import { AtalhoServicos } from '@/features/servicos/ui/AtalhoServicos';
import { useScan } from '@/features/wifi/hooks/ScanProvider';
import { useScanInicial } from '@/features/wifi/hooks/useScanInicial';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { HOST_INTERNET, usePing } from '@/hooks/usePing';
import { addHistory } from '@/storage/history';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { horaMinuto, nomeRede } from '@/ui/formato';
import { ItemLista } from '@/ui/ItemLista';
import { qualidadeSinal } from '@/ui/qualidade';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function useVerificacao() {
  const { connection, guardarPing, registrarVerificacao } = useWifi();
  const { atualizar, redes } = useScan();
  const { medir } = usePing();
  const [verificando, setVerificando] = useState(false);
  const [falha, setFalha] = useState(false);

  const verificar = async () => {
    if (!connection) return;
    setVerificando(true);
    setFalha(false);
    try {
      const [scan, stats] = await Promise.all([atualizar(), medir(HOST_INTERNET)]);
      if (stats) guardarPing(stats);
      const nota = score({ conn: connection, networks: scan?.networks ?? redes, stats: stats ?? undefined });
      registrarVerificacao(stats);
      await addHistory({
        timestamp: Date.now(),
        ssid: connection.ssid,
        rssi: connection.rssi,
        frequency: connection.frequency,
        score: nota.value,
        stats,
      });
    } catch {
      setFalha(true);
    } finally {
      setVerificando(false);
    }
  };

  return { verificar, verificando, falha };
}

function Atalhos() {
  const router = useRouter();
  return (
    <>
      <ItemLista
        icone="star-outline"
        titulo="Nota e dicas"
        detalhe="Todas as dicas e o que conta na nota"
        aoTocar={() => router.push('/nota')}
      />
      <ItemLista
        icone="television-play"
        titulo="Minha internet aguenta?"
        detalhe="4K, jogo e videochamada"
        aoTocar={() => router.push('/aguenta')}
      />
      <ItemLista icone="shield-outline" titulo="Segurança" aoTocar={() => router.push('/seguranca')} />
    </>
  );
}

function Resumo() {
  const { connection, verificacao } = useWifi();
  const nota = useNota();
  const { erro } = useScan();
  const { verificar, verificando, falha } = useVerificacao();
  if (!connection) return null;
  return (
    <>
      <Cartao>
        {verificacao && nota && <AnelNota nota={nota.value} />}
        <Texto tipo="secao" className="text-center">
          {nomeRede(connection.ssid)}
        </Texto>
        <Texto className="text-center">{`${connection.rssi} dBm, sinal ${qualidadeSinal(connection.rssi).palavra.toLowerCase()}`}</Texto>
        <Texto tipo="apoio" className="text-center">
          {verificacao
            ? `Verificado às ${horaMinuto(verificacao.quando)}: sinal, redes vizinhas, segurança${
                verificacao.stats ? ' e ping na internet' : ''
              }. A velocidade não entra na nota.`
            : 'Ainda não verificado. Toque em Verificar minha rede para ver a nota.'}
        </Texto>
      </Cartao>
      {verificacao && (verificacao.stats?.avg ?? null) === null && (
        <Aviso texto="O ping na internet falhou. Confira se há internet e verifique de novo." />
      )}
      <Botao titulo={verificando ? 'Verificando...' : 'Verificar minha rede'} aoTocar={verificar} desativado={verificando} />
      {falha && <Aviso texto="Não deu para concluir a verificação. Tente de novo." />}
      {erro && <Aviso texto="Não deu para buscar as redes, então a nota pode faltar. Tente de novo." />}
      {verificacao && !nota && !erro && <Esqueleto linhas={2} />}
      {verificacao && nota?.tips[0] && <Dica dica={nota.tips[0]} />}
    </>
  );
}

export default function Inicio() {
  useScanInicial();
  const { connection } = useWifi();
  return (
    <Tela titulo="LupaNet" marca>
      <AvisoAtualizacao />
      <Requisitos>
        <Resumo />
      </Requisitos>
      {connection && <Atalhos />}
      <AtalhoServicos />
    </Tela>
  );
}
