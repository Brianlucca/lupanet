import { useNota } from '@/hooks/useNota';
import { useWifi } from '@/hooks/WifiProvider';
import { useScanInicial } from '@/hooks/useScanInicial';
import { AnelNota } from '@/ui/AnelNota';
import { Aviso } from '@/ui/Aviso';
import { Cartao } from '@/ui/Cartao';
import { Dica } from '@/ui/Dica';
import { Esqueleto } from '@/ui/Esqueleto';
import { Requisitos } from '@/ui/Requisitos';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function Detalhes() {
  const nota = useNota();
  const { ultimoPing } = useWifi();
  const { erro } = useScanInicial();
  if (erro && !nota) return <Aviso texto="Não deu para buscar as redes. Atualize na aba Canais." />;
  if (!nota) return <Esqueleto />;
  return (
    <>
      <Cartao>
        <AnelNota nota={nota.value} />
        <Texto tipo="apoio">
          {ultimoPing
            ? 'Contam o sinal, as redes vizinhas, a segurança e o ping. A velocidade da internet não entra.'
            : 'Nota parcial, só do Wi-Fi: a internet ainda não foi testada. Verifique sua rede no Início.'}
        </Texto>
      </Cartao>
      {nota.tips.length === 0 && <Texto>Nenhuma dica agora. Sua rede está em ordem no que dá para medir.</Texto>}
      {nota.tips.map((dica) => (
        <Dica key={dica.id} dica={dica} />
      ))}
    </>
  );
}

export default function Nota() {
  return (
    <Tela>
      <Requisitos>
        <Detalhes />
      </Requisitos>
    </Tela>
  );
}
