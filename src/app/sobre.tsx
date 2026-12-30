import Constants from 'expo-constants';

import { ProcurarAtualizacao } from '@/features/atualizacao/ui/ProcurarAtualizacao';
import { Cartao } from '@/ui/Cartao';
import { Logo } from '@/ui/Marca';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

export default function Sobre() {
  return (
    <Tela>
      <Cartao titulo="LupaNet">
        <Logo tamanho={64} />
        <Texto>Diagnóstico de Wi-Fi para entender por que a internet está ruim em casa.</Texto>
        <Texto tipo="apoio">{`Versão ${Constants.expoConfig?.version ?? ''}`}</Texto>
        <ProcurarAtualizacao />
      </Cartao>
      <Cartao titulo="Privacidade">
        <Texto>Sem conta e sem coleta: histórico, cômodos e medições ficam só neste aparelho.</Texto>
        <Texto>A localização é pedida porque o Android a exige para ler redes Wi-Fi. Não guardamos onde você está.</Texto>
        <Texto>
          Os testes de ping e DNS falam com servidores na internet, inclusive a checagem automática de conexão. Os sites de
          velocidade são de terceiros e seguem as próprias políticas.
        </Texto>
        <Texto>
          Ao abrir, e quando você toca em Atualizar em Serviços online, o app acessa os sites escolhidos (Google, redes
          sociais, streaming, bancos e gov.br) só para medir o tempo de resposta. Cada site vê o seu endereço IP, como em
          qualquer visita; nenhum dado seu é enviado. O ping e o traceroute acessam o endereço que você digitar.
        </Texto>
        <Texto>
          Para avisar de versão nova, o app consulta o GitHub ao abrir e quando você pede. O GitHub vê o seu endereço IP;
          nenhuma medição é enviada.
        </Texto>
      </Cartao>
      <Cartao titulo="O que o Android limita">
        <Texto>Só dá para buscar redes 4 vezes a cada 2 minutos.</Texto>
        <Texto>Interferência considera apenas outras redes Wi-Fi.</Texto>
        <Texto>A lista de aparelhos pode vir incompleta.</Texto>
      </Cartao>
    </Tela>
  );
}
