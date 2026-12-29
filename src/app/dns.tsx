import Wifi from '@wifi';
import { useState } from 'react';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import type { DnsResult } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { milissegundos } from '@/ui/formato';
import { ItemLista } from '@/ui/ItemLista';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

const publicos: Record<string, string> = { '1.1.1.1': 'Cloudflare', '8.8.8.8': 'Google', '9.9.9.9': 'Quad9' };

function Teste() {
  const atuais = useWifi().connection?.dnsServers ?? [];
  const [resultados, setResultados] = useState<DnsResult[] | null>(null);
  const [testando, setTestando] = useState(false);
  const [erro, setErro] = useState(false);
  const testar = async () => {
    setTestando(true);
    setErro(false);
    try {
      const servidores = [...new Set([...atuais, ...Object.keys(publicos)])];
      const lista = await Promise.all(servidores.map((s) => Wifi.dnsQuery(s, 'example.com', 2000)));
      setResultados(lista.sort((a, b) => (a.ms ?? Infinity) - (b.ms ?? Infinity)));
    } catch {
      setErro(true);
    } finally {
      setTestando(false);
    }
  };
  const nome = (servidor: string) => (atuais.includes(servidor) ? 'Em uso na sua rede' : publicos[servidor]);
  return (
    <>
      <Texto>DNS é o serviço que encontra o endereço dos sites. Quanto menor o tempo, melhor.</Texto>
      <Botao titulo={testando ? 'Testando...' : 'Testar DNS'} aoTocar={testar} desativado={testando} />
      {erro && <Aviso texto="Não deu para testar. Confira a conexão e tente de novo." />}
      {testando && <Esqueleto />}
      {!testando &&
        resultados?.map((r, i) => (
          <ItemLista
            key={r.server}
            icone={r.ms === null ? 'close-circle-outline' : i === 0 ? 'trophy-outline' : 'dns-outline'}
            cor={r.ms === null ? 'ruim' : i === 0 ? 'bom' : 'primaria'}
            titulo={`${r.server}: ${milissegundos(r.ms)}`}
            detalhe={[i === 0 && r.ms !== null && 'Mais rápido', nome(r.server), r.error && 'falhou'].filter(Boolean).join(', ')}
          />
        ))}
      {!testando && resultados && (
        <Cartao titulo="Como trocar o DNS">
          <Texto>Só vale a pena se outro for bem mais rápido que o seu.</Texto>
          <Texto>No celular: Ajustes, Rede e internet, DNS particular. Os nomes mudam um pouco em cada aparelho.</Texto>
          <Texto>Digite one.one.one.one (1.1.1.1), dns.google (8.8.8.8) ou dns.quad9.net (9.9.9.9).</Texto>
          <Texto>Para a casa toda, troque o DNS na página do roteador.</Texto>
        </Cartao>
      )}
    </>
  );
}

export default function Dns() {
  return (
    <Tela>
      <Requisitos>
        <Teste />
      </Requisitos>
    </Tela>
  );
}
