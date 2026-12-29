import { useState } from 'react';

import { useRota } from '@/features/ping/hooks/useRota';
import { validarEndereco } from '@/features/ping/lib/endereco';
import { CartaoRota } from '@/features/ping/ui/CartaoRota';
import { ResultadoPing } from '@/features/ping/ui/ResultadoPing';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { HOST_INTERNET, usePing } from '@/hooks/usePing';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Campo } from '@/ui/Campo';
import { Esqueleto } from '@/ui/Esqueleto';
import { Segmentado } from '@/ui/Segmentado';
import { Tela } from '@/ui/Tela';

type Destino = 'internet' | 'roteador' | 'outro';

function Medidor() {
  const { connection, semInternet, guardarPing } = useWifi();
  const { medindo, erro, medida, medir } = usePing();
  const { rota, tracando, erro: erroRota, iniciar, parar } = useRota();
  const [destino, setDestino] = useState<Destino>('internet');
  const [digitado, setDigitado] = useState('');
  const outro = validarEndereco(digitado);
  const host = destino === 'internet' ? HOST_INTERNET : destino === 'roteador' ? connection?.gateway : outro;
  const invalido = destino === 'outro' && !!digitado.trim() && !outro;
  const ocupado = medindo || tracando;
  const testar = async () => {
    if (!host) return;
    const stats = await medir(host);
    if (stats && destino === 'internet' && !semInternet) guardarPing(stats);
  };
  return (
    <>
      <Segmentado
        opcoes={[
          { valor: 'internet', nome: 'Internet' },
          { valor: 'roteador', nome: 'Roteador' },
          { valor: 'outro', nome: 'Outro' },
        ]}
        valor={destino}
        aoMudar={setDestino}
      />
      {destino === 'outro' && (
        <Campo
          rotulo="Site ou IP"
          placeholder="exemplo.com.br ou 8.8.8.8"
          value={digitado}
          onChangeText={setDigitado}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          maxLength={254}
          onSubmitEditing={testar}
        />
      )}
      {invalido && <Aviso texto="Digite só o nome do site ou o IP, sem https://, barras ou espaços." />}
      <Botao titulo={medindo ? 'Testando...' : 'Testar ping'} aoTocar={testar} desativado={ocupado || !host} />
      {tracando ? (
        <Botao titulo="Parar traceroute" variante="secundario" aoTocar={parar} />
      ) : (
        <Botao titulo="Traçar caminho (traceroute)" variante="secundario" aoTocar={() => host && iniciar(host)} desativado={ocupado || !host} />
      )}
      {destino === 'roteador' && !host && <Aviso texto="O Android não informou o endereço do roteador." />}
      {erro && <Aviso texto="Não deu para testar. Confira a conexão e tente de novo." />}
      {erroRota === 'endereco' && <Aviso texto="Não achei esse endereço. Confira o nome e a conexão." />}
      {erroRota === 'falha' && <Aviso texto="Não deu para traçar o caminho neste aparelho." />}
      {medindo && <Esqueleto />}
      {medida && <ResultadoPing medida={medida} />}
      {tracando && !rota && <Esqueleto />}
      {rota && <CartaoRota rota={rota} tracando={tracando} />}
    </>
  );
}

export default function Ping() {
  return (
    <Tela>
      <Requisitos>
        <Medidor />
      </Requisitos>
    </Tela>
  );
}
