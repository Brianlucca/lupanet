import Wifi from '@wifi';
import { useState } from 'react';

import { Requisitos } from '@/features/wifi/ui/Requisitos';
import type { Device } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { ItemLista } from '@/ui/ItemLista';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function papel(aparelho: Device) {
  if (aparelho.isGateway) return 'Roteador';
  return aparelho.isSelf ? 'Este celular' : null;
}

function Aparelho({ aparelho }: { aparelho: Device }) {
  const { ip, name, isGateway, isSelf } = aparelho;
  return (
    <ItemLista
      icone={isGateway ? 'router-wireless' : isSelf ? 'cellphone' : 'devices'}
      titulo={name ?? ip}
      detalhe={[name && ip, papel(aparelho)].filter(Boolean).join(', ')}
    />
  );
}

function Busca() {
  const [aparelhos, setAparelhos] = useState<Device[] | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState(false);
  const buscar = async () => {
    setBuscando(true);
    setErro(false);
    try {
      setAparelhos(await Wifi.discoverDevices(5000));
    } catch {
      setErro(true);
    } finally {
      setBuscando(false);
    }
  };
  return (
    <>
      <Aviso texto="A lista pode vir incompleta: aparelhos em repouso, que bloqueiam respostas ou fora da faixa de 254 endereços não aparecem." />
      <Botao titulo={buscando ? 'Procurando...' : 'Procurar aparelhos'} aoTocar={buscar} desativado={buscando} />
      {erro && <Aviso texto="Não deu para procurar. Confira a conexão e tente de novo." />}
      {buscando && <Esqueleto linhas={4} />}
      {!buscando && aparelhos && <Texto tipo="secao">{`Encontrados: ${aparelhos.length}`}</Texto>}
      {!buscando && aparelhos?.map((a) => <Aparelho key={a.ip} aparelho={a} />)}
      {!buscando && aparelhos && (
        <Cartao titulo="Tem um intruso?">
          <Texto>Conte os seus aparelhos ligados agora: celulares, TVs, computadores e outros. Muitos aparecem só com números.</Texto>
          <Texto>Desligue o Wi-Fi de um deles, procure de novo e veja qual número sumiu. Repita até sobrar o que você não conhece.</Texto>
          <Texto>Na dúvida, troque a senha do Wi-Fi, use WPA2 ou WPA3 e desligue o WPS no roteador.</Texto>
        </Cartao>
      )}
    </>
  );
}

export default function Aparelhos() {
  return (
    <Tela>
      <Requisitos>
        <Busca />
      </Requisitos>
    </Tela>
  );
}
