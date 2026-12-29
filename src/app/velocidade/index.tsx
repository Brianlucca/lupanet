import { useRouter } from 'expo-router';

import { ListaVelocidade } from '@/features/velocidade/ui/ListaVelocidade';
import { sites } from '@/features/velocidade/ui/sitesVelocidade';
import { useGuardado } from '@/hooks/useGuardado';
import { listSpeedTests } from '@/storage/speed';
import { Aviso } from '@/ui/Aviso';
import { ItemLista } from '@/ui/ItemLista';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

export default function Velocidade() {
  const router = useRouter();
  const { dados, erro, recarregar } = useGuardado(listSpeedTests);
  return (
    <Tela>
      <Texto>Escolha um site. Ele é de terceiros, abre dentro do app e o teste gasta dados.</Texto>
      {sites.map((site) => (
        <ItemLista
          key={site.id}
          icone="open-in-app"
          titulo={site.nome}
          detalhe={site.detalhe}
          aoTocar={() => router.push({ pathname: '/velocidade/[site]', params: { site: site.id } })}
        />
      ))}
      <Texto tipo="secao" accessibilityRole="header">
        Últimos testes
      </Texto>
      {erro && <Aviso texto="Não deu para ler os testes salvos." />}
      {dados?.length === 0 && <Texto tipo="apoio">Depois de testar em um site, toque em Salvar resultado.</Texto>}
      {dados && <ListaVelocidade testes={dados} limite={5} aoMudar={recarregar} />}
    </Tela>
  );
}
