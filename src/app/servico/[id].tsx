import Wifi, { wifiDisponivel } from '@wifi';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { useServicos } from '@/features/servicos/hooks/ServicosProvider';
import { buscarServico, enderecoDe, ID_ROTEADOR, type Servico } from '@/features/servicos/lib/catalog';
import { estadoDe, resumir } from '@/features/servicos/lib/status';
import { ESTADOS } from '@/features/servicos/ui/estados';
import { GraficoHistorico } from '@/features/servicos/ui/GraficoHistorico';
import { SeloServico } from '@/features/servicos/ui/SeloServico';
import { Botao } from '@/ui/Botao';
import { Cartao } from '@/ui/Cartao';
import { Estado } from '@/ui/Estado';
import { dataHora, milissegundos } from '@/ui/formato';
import { Selo } from '@/ui/Selo';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function useIp(host: string | null) {
  const [ip, setIp] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!host || !wifiDisponivel) return;
    let vivo = true;
    Wifi.resolve(host)
      .catch(() => null)
      .then((valor) => vivo && setIp(valor));
    return () => {
      vivo = false;
    };
  }, [host]);
  if (!host || !wifiDisponivel) return 'indisponível';
  return ip === undefined ? 'procurando...' : (ip ?? 'não encontrado');
}

function Linha({ nome, valor }: { nome: string; valor: string }) {
  return (
    <View className="flex-row justify-between gap-3" accessible>
      <Texto tipo="apoio">{nome}</Texto>
      <Texto className="shrink text-right font-semibold" selectable>
        {valor}
      </Texto>
    </View>
  );
}

function Detalhe({ servico }: { servico: Servico }) {
  const { historico, gateway, ocupado, atualizar, apagar, visiveis, mostraRoteador } = useServicos();
  const roteador = servico.id === ID_ROTEADOR;
  const host = enderecoDe(servico);
  const ipDoSite = useIp(host);
  const amostras = historico[servico.id] ?? [];
  const { ultima, minimo, media, maximo, falhas, total } = resumir(amostras);
  const estado = total ? ESTADOS[estadoDe(ultima, roteador)] : null;
  const visivel = roteador ? mostraRoteador : visiveis.some((s) => s.id === servico.id);
  const confirmar = () =>
    Alert.alert(`Apagar o histórico de ${servico.nome}?`, 'Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => apagar(servico.id).catch(() => {}) },
    ]);
  return (
    <>
      <Cartao>
        <View className="flex-row items-center gap-3">
          <SeloServico servico={servico} tamanho={56} />
          <View className="flex-1">
            <Texto tipo="titulo">{servico.nome}</Texto>
            {estado && <Selo palavra={estado.palavra} tom={estado.tom} />}
          </View>
        </View>
        <Linha nome="Endereço" valor={host ?? (gateway ? gateway : 'sem acesso ao Wi-Fi')} />
        <Linha nome="IP" valor={roteador ? (gateway ?? 'indisponível') : ipDoSite} />
        <Linha nome="Teste" valor={roteador ? 'Ping' : 'Pedido HTTPS'} />
        {!!total && <Linha nome="Último teste" valor={dataHora(amostras[total - 1].t)} />}
      </Cartao>
      {total ? (
        <>
          <Cartao titulo="Números">
            <Linha nome="Última latência" valor={milissegundos(ultima)} />
            <Linha nome="Mínimo" valor={minimo === null ? 'sem dado' : milissegundos(minimo)} />
            <Linha nome="Média" valor={media === null ? 'sem dado' : milissegundos(media)} />
            <Linha nome="Máximo" valor={maximo === null ? 'sem dado' : milissegundos(maximo)} />
            <Linha nome="Falhas" valor={`${falhas} de ${total}`} />
          </Cartao>
          <Cartao titulo="Histórico">
            <GraficoHistorico amostras={amostras} roteador={roteador} />
          </Cartao>
        </>
      ) : (
        <Estado icone="history" titulo="Sem histórico" frase="Toque em Atualizar todos para fazer a primeira medição." />
      )}
      {visivel && <Botao titulo={ocupado ? 'Testando...' : 'Atualizar todos'} aoTocar={atualizar} desativado={ocupado} />}
      {!!total && <Botao titulo="Apagar histórico" variante="perigo" aoTocar={confirmar} />}
      <Texto tipo="apoio">
        {roteador
          ? 'O histórico fica só neste aparelho e pode misturar redes diferentes.'
          : 'O histórico fica só neste aparelho. A latência inclui abrir a conexão segura, por isso é maior que a de um ping.'}
      </Texto>
    </>
  );
}

export default function TelaServico() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const servico = buscarServico(id);
  return (
    <Tela>
      <Stack.Screen options={{ title: servico?.nome ?? 'Serviço' }} />
      {servico ? (
        <Detalhe servico={servico} />
      ) : (
        <Estado icone="help-circle-outline" titulo="Serviço não encontrado" frase="Volte a Serviços online e toque em um serviço." />
      )}
    </Tela>
  );
}
