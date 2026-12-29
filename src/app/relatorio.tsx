import { wifiDisponivel } from '@wifi';

import { useRelatorio } from '@/features/relatorio/hooks/useRelatorio';
import { useScanInicial } from '@/features/wifi/hooks/useScanInicial';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

export default function Relatorio() {
  useScanInicial();
  const { gerar, gerando, erro } = useRelatorio();
  return (
    <Tela>
      <Texto>O PDF reúne a rede atual, nota, segurança, cômodos, testes de velocidade e histórico que estiverem disponíveis.</Texto>
      <Texto tipo="apoio">Ele pode conter o nome da sua rede. Você escolhe com quem compartilhar.</Texto>
      {!wifiDisponivel && <Aviso texto="Ler o Wi-Fi precisa do app instalado. O PDF sai só com o que já está salvo." />}
      <Botao titulo={gerando ? 'Gerando...' : 'Gerar e compartilhar'} aoTocar={gerar} desativado={gerando} />
      {erro && <Aviso texto="Não deu para gerar o relatório. Tente de novo." />}
    </Tela>
  );
}
