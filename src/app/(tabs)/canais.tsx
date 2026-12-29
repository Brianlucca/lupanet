import { useState } from 'react';

import { GraficoCanais } from '@/features/canais/ui/GraficoCanais';
import { Interferencia } from '@/features/canais/ui/Interferencia';
import { ListaRedes } from '@/features/canais/ui/ListaRedes';
import { useScanInicial } from '@/features/wifi/hooks/useScanInicial';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { BAND_LABEL, bandOf, bestBand, bestChannel } from '@/lib/channels';
import type { Band, WifiStatus } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { contarRedes } from '@/ui/formato';
import { Segmentado } from '@/ui/Segmentado';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function bandasDe(status: WifiStatus): Band[] {
  const bandas: Band[] = ['2.4'];
  if (status.supports5GHz) bandas.push('5');
  if (status.supports6GHz) bandas.push('6');
  return bandas;
}

function Analise({ status }: { status: WifiStatus }) {
  const { connection } = useWifi();
  const { snapshot, redes, carregando, erro, atualizar, espera } = useScanInicial();
  const [escolha, setEscolha] = useState<Band | null>(null);
  const banda = escolha ?? (connection ? bandOf(connection.frequency) : '2.4');
  const daBanda = redes.filter((r) => bandOf(r.frequency) === banda).sort((a, b) => b.rssi - a.rssi);
  const melhor = bestChannel(redes, banda, connection?.bssid ?? undefined);
  const rotuloBotao = carregando ? 'Procurando...' : espera > 0 ? `Atualizar em ${espera}s` : 'Atualizar redes';
  return (
    <>
      <Segmentado opcoes={bandasDe(status).map((b) => ({ valor: b, nome: BAND_LABEL[b] }))} valor={banda} aoMudar={setEscolha} />
      {erro && <Aviso texto="Não deu para buscar as redes. Tente de novo." />}
      {!snapshot && carregando && <Esqueleto linhas={4} />}
      {snapshot && !snapshot.fresh && <Aviso texto="O Android limita as buscas. Estes resultados podem estar antigos." />}
      {snapshot && redes.length > 0 && (
        <Cartao>
          <Texto tipo="secao">{`Melhor canal: ${melhor}`}</Texto>
          <Texto tipo="secao">{`Melhor banda: ${BAND_LABEL[bestBand(redes, connection, status).band]}`}</Texto>
          <Texto tipo="apoio">{bestBand(redes, connection, status).reason}</Texto>
        </Cartao>
      )}
      {snapshot && <Interferencia conn={connection} redes={redes} banda={banda} melhor={melhor} />}
      <Botao titulo={rotuloBotao} aoTocar={atualizar} desativado={carregando || espera > 0} />
      {snapshot && (
        <Cartao titulo="Redes por canal">
          <GraficoCanais
            redes={daBanda}
            banda={banda}
            minhaBssid={connection?.bssid}
            rotulo={`Gráfico de canais em ${BAND_LABEL[banda]}, ${contarRedes(daBanda.length)}.`}
          />
          <ListaRedes redes={daBanda} minhaBssid={connection?.bssid} />
        </Cartao>
      )}
    </>
  );
}

export default function Canais() {
  const { status } = useWifi();
  return (
    <Tela titulo="Canais">
      <Requisitos conectado={false}>{status && <Analise status={status} />}</Requisitos>
    </Tela>
  );
}
