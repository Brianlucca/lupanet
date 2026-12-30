import { useRouter } from 'expo-router';

import { ItemLista } from '@/ui/ItemLista';

import { useServicos } from '../hooks/ServicosProvider';
import { useDiagnostico } from '../hooks/useDiagnostico';
import { ICONES_DIAGNOSTICO } from './diagnosticos';

export function AtalhoServicos() {
  const router = useRouter();
  const { ocupado, mudouRede } = useServicos();
  const diagnostico = useDiagnostico();
  const resumo = ocupado
    ? 'Testando...'
    : mudouRede
      ? 'Você mudou de rede. Teste de novo.'
      : (diagnostico?.titulo ?? 'Veja se sites, bancos e roteador respondem');
  return (
    <ItemLista
      icone={diagnostico ? ICONES_DIAGNOSTICO[diagnostico.tom] : 'web'}
      cor={diagnostico?.tom ?? 'primaria'}
      titulo="Serviços online"
      detalhe={resumo}
      aoTocar={() => router.push('/servicos-online')}
    />
  );
}
