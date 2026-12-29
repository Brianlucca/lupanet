import { useScanInicial } from '@/features/wifi/hooks/useScanInicial';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { verifiedIssues } from '@/lib/security';
import { Aviso } from '@/ui/Aviso';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { nomeRede, nomeSeguranca } from '@/ui/formato';
import type { Qualidade } from '@/ui/qualidade';
import { Selo } from '@/ui/Selo';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function resultado(problemas: string[] | null): Qualidade {
  if (!problemas) return { palavra: 'Não verificado', tom: 'medio' };
  if (problemas.length) return { palavra: 'Precisa de atenção', tom: 'ruim' };
  return { palavra: 'Nenhum problema encontrado', tom: 'bom' };
}

function Analise() {
  const { connection } = useWifi();
  const { snapshot, redes, erro } = useScanInicial();
  if (!connection) return null;
  if (erro && !snapshot) return <Aviso texto="Não deu para buscar as redes. Atualize na aba Canais." />;
  if (!snapshot) return <Esqueleto />;
  const problemas = verifiedIssues(connection, redes);
  return (
    <>
      <Cartao titulo={nomeRede(connection.ssid)}>
        <Texto>{`Proteção: ${nomeSeguranca[connection.security]}`}</Texto>
        <Selo {...resultado(problemas)} />
      </Cartao>
      {!problemas && <Aviso texto="Não deu para confirmar a proteção desta rede. Atualize as redes na aba Canais." />}
      {problemas?.map((problema) => (
        <Aviso key={problema} texto={problema} />
      ))}
      <Texto tipo="apoio">Verificamos só o que o Android informa sobre a rede. Senha fraca não dá para detectar.</Texto>
    </>
  );
}

export default function Seguranca() {
  return (
    <Tela>
      <Requisitos>
        <Analise />
      </Requisitos>
    </Tela>
  );
}
