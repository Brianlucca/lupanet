import { useState } from 'react';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useWifi } from '@/features/wifi/hooks/WifiProvider';
import { qrProtection, wifiQrPayload, type QrProtection } from '@/lib/wifiQr';
import { Botao } from '@/ui/Botao';
import { Campo } from '@/ui/Campo';
import { coresQr } from '@/ui/cores';
import { Segmentado } from '@/ui/Segmentado';
import { Tela } from '@/ui/Tela';
import { Texto } from '@/ui/Texto';

function Codigo({ nome, senha, protecao }: { nome: string; senha: string; protecao: QrProtection }) {
  return (
    <View
      className="items-center self-center rounded-cartao p-4"
      style={{ backgroundColor: coresQr.fundo }}
      accessible
      accessibilityLabel={`QR Code para entrar na rede ${nome}`}>
      <QRCode
        value={wifiQrPayload(nome, senha, protecao)}
        size={240}
        color={coresQr.frente}
        backgroundColor={coresQr.fundo}
      />
    </View>
  );
}

export default function QrCodeWifi() {
  const { connection } = useWifi();
  const [digitado, setDigitado] = useState<string | null>(null);
  const [senha, setSenha] = useState('');
  const [escolhida, setEscolhida] = useState<QrProtection | null>(null);
  const [visivel, setVisivel] = useState(false);
  const nome = digitado ?? connection?.ssid ?? '';
  const protecao = escolhida ?? qrProtection(digitado === null ? connection?.security : undefined);
  const aberta = protecao === 'open';
  return (
    <Tela>
      <Campo rotulo="Nome da rede" value={nome} onChangeText={setDigitado} autoCapitalize="none" autoCorrect={false} maxLength={32} />
      <Segmentado
        opcoes={[
          { valor: 'wpa2', nome: 'WPA' },
          { valor: 'wep', nome: 'WEP' },
          { valor: 'open', nome: 'Sem senha' },
        ]}
        valor={protecao}
        aoMudar={setEscolhida}
      />
      {!aberta && (
        <>
          <Campo
            rotulo="Senha da rede"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!visivel}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={64}
          />
          <Botao titulo={visivel ? 'Esconder senha' : 'Mostrar senha'} variante="secundario" aoTocar={() => setVisivel(!visivel)} />
        </>
      )}
      {nome && (aberta || senha) ? (
        <Codigo nome={nome} senha={aberta ? '' : senha} protecao={protecao} />
      ) : (
        <Texto tipo="apoio">Preencha os campos para ver o QR Code.</Texto>
      )}
      <Texto tipo="apoio">A senha não é salva. Quem ler o código consegue vê-la.</Texto>
    </Tela>
  );
}
