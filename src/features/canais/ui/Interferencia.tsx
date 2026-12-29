import { BAND_LABEL, bandOf, channelLoad, channelOf, loadAt } from '@/lib/channels';
import type { Band, Connection, Network } from '@/types';
import { Cartao } from '@/ui/Cartao';
import { redesVizinhas } from '@/ui/formato';
import { Texto } from '@/ui/Texto';

interface Props {
  conn: Connection | null;
  redes: Network[];
  banda: Band;
  melhor: number | null;
}

export function Interferencia({ conn, redes, banda, melhor }: Props) {
  if (!conn || bandOf(conn.frequency) !== banda) {
    return (
      <Cartao titulo="Interferência">
        <Texto>{`Sua conexão não está em ${BAND_LABEL[banda]}.`}</Texto>
        <Texto tipo="apoio">O Android só enxerga interferência de outras redes Wi-Fi.</Texto>
      </Cartao>
    );
  }
  const meu = channelOf(conn.frequency);
  const proprio = conn.bssid ?? undefined;
  const atual = loadAt(redes, conn.frequency, proprio);
  const alvo = channelLoad(redes, banda, proprio).find((c) => c.channel === melhor);
  const trocar = !!alvo && alvo.channel !== meu && alvo.load < atual.load;
  return (
    <Cartao titulo="Interferência">
      <Texto>{`Seu canal é o ${meu}, com ${redesVizinhas(atual.count)} disputando espaço.`}</Texto>
      <Texto>{trocar ? `Recomendação: mude o roteador para o canal ${melhor}.` : 'Recomendação: mantenha o canal atual.'}</Texto>
      <Texto tipo="apoio">Só entram na conta outras redes Wi-Fi.</Texto>
    </Cartao>
  );
}
