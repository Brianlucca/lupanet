import { useState } from 'react';
import { Alert } from 'react-native';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { Requisitos } from '@/features/wifi/ui/Requisitos';
import { useGuardado } from '@/hooks/useGuardado';
import { findRoom, listRooms, removeRoom, saveRoom } from '@/storage/rooms';
import type { Room } from '@/types';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Campo } from '@/ui/Campo';
import { Cartao } from '@/ui/Cartao';
import { Esqueleto } from '@/ui/Esqueleto';
import { Estado } from '@/ui/Estado';
import { dataHora } from '@/ui/formato';
import { qualidadeSinal } from '@/ui/qualidade';
import { Selo } from '@/ui/Selo';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function Novo({ comodos, aoSalvar }: { comodos: Room[]; aoSalvar: () => void }) {
  const { connection, ultimoPing } = useWifi();
  const [nome, setNome] = useState('');
  if (!connection) return null;
  const salvar = async () => {
    try {
      await saveRoom({
        name: nome.trim(),
        timestamp: Date.now(),
        ssid: connection.ssid,
        rssi: connection.rssi,
        frequency: connection.frequency,
        stats: ultimoPing,
      });
      setNome('');
      aoSalvar();
    } catch {
      Alert.alert('Não deu para salvar', 'Tente de novo.');
    }
  };
  const confirmar = () => {
    const existente = findRoom(comodos, nome);
    if (!existente) return salvar();
    Alert.alert('Substituir cômodo?', `${existente.name} já tem uma leitura salva. A nova vai apagar a anterior.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Substituir', style: 'destructive', onPress: salvar },
    ]);
  };
  return (
    <Cartao titulo={`Sinal aqui: ${connection.rssi} dBm`}>
      <Campo rotulo="Nome do cômodo" value={nome} onChangeText={setNome} maxLength={40} placeholder="Ex.: Quarto" />
      <Botao titulo="Salvar neste cômodo" aoTocar={confirmar} desativado={!nome.trim()} />
    </Cartao>
  );
}

function Comodo({ comodo, pior, aoRemover }: { comodo: Room; pior: boolean; aoRemover: () => void }) {
  return (
    <Cartao titulo={comodo.name}>
      {pior && <Aviso texto="Pior sinal da casa" />}
      <Selo {...qualidadeSinal(comodo.rssi)} />
      <Texto>{`${comodo.rssi} dBm`}</Texto>
      <Texto tipo="apoio">{dataHora(comodo.timestamp)}</Texto>
      <Botao titulo="Remover" rotulo={`Remover ${comodo.name}`} variante="secundario" aoTocar={aoRemover} />
    </Cartao>
  );
}

export default function Comodos() {
  const { dados, erro, recarregar } = useGuardado(listRooms);
  const comodos = [...(dados ?? [])].sort((a, b) => a.rssi - b.rssi);
  const remover = (comodo: Room) =>
    Alert.alert('Remover cômodo?', comodo.name, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => removeRoom(comodo.id).then(recarregar) },
    ]);
  return (
    <Tela>
      <Requisitos>
        <Novo comodos={comodos} aoSalvar={recarregar} />
      </Requisitos>
      {erro && <Aviso texto="Não deu para ler os cômodos salvos." />}
      {!dados && !erro && <Esqueleto />}
      {dados?.length === 0 && (
        <Estado icone="floor-plan" titulo="Nenhum cômodo ainda" frase="Vá até um cômodo, dê um nome e salve o sinal." />
      )}
      {comodos.map((comodo, i) => (
        <Comodo key={comodo.id} comodo={comodo} pior={i === 0 && comodos.length > 1} aoRemover={() => remover(comodo)} />
      ))}
    </Tela>
  );
}
