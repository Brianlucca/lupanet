import { useState } from 'react';
import { KeyboardAvoidingView, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  NAME_MAX,
  SPEED_FIELDS,
  SPEED_LIMITS,
  valuesFromDraft,
  type SpeedField,
  type SpeedReading,
  type SpeedValues,
} from '@/features/velocidade/lib/speed';
import { Aviso } from '@/ui/Aviso';
import { Botao } from '@/ui/Botao';
import { Campo } from '@/ui/Campo';
import { Texto } from '@/ui/Texto';

import { IconeMetrica } from './metricas';

const nomes: Record<SpeedField, string> = {
  download: 'Download',
  upload: 'Upload',
  ping: 'Ping',
  bufferbloat: 'Bufferbloat (opcional)',
};

interface Props {
  leitura: SpeedReading;
  aoSalvar: (valores: SpeedValues, nome: string) => void;
  aoCancelar: () => void;
}

export function FormVelocidade({ leitura, aoSalvar, aoCancelar }: Props) {
  const inicial = leitura.draft;
  const { top, bottom } = useSafeAreaInsets();
  const [rascunho, setRascunho] = useState(inicial);
  const [nome, setNome] = useState('');
  const valores = valuesFromDraft(rascunho);
  const preenchido = SPEED_FIELDS.some((campo) => inicial[campo]);
  return (
    <Modal animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={aoCancelar}>
      <KeyboardAvoidingView behavior="padding" className="flex-1 bg-fundo">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 16, padding: 16, paddingTop: top + 16, paddingBottom: bottom + 24 }}>
          <Texto tipo="titulo" accessibilityRole="header">
            Salvar resultado
          </Texto>
          <Texto tipo="apoio">
            {preenchido
              ? 'Lemos estes valores da página. Confira antes de salvar.'
              : 'Não lemos valores da página. Copie os números que o site mostrou.'}
          </Texto>
          {leitura.running && (
            <Aviso texto="O teste ainda está rodando. Espere terminar, toque em Cancelar e depois em Salvar resultado de novo." />
          )}
          <Campo rotulo="Nome (opcional): de quem é ou onde foi" value={nome} onChangeText={setNome} maxLength={NAME_MAX} />
          {SPEED_FIELDS.map((campo) => (
            <Campo
              key={campo}
              icone={<IconeMetrica campo={campo} />}
              rotulo={`${nomes[campo]} em ${SPEED_LIMITS[campo].unit}`}
              value={rascunho[campo]}
              onChangeText={(texto) => setRascunho((atual) => ({ ...atual, [campo]: texto }))}
              keyboardType="decimal-pad"
              maxLength={8}
            />
          ))}
          {!valores && <Aviso texto="Preencha download, upload e ping com números válidos." />}
          <Botao titulo="Salvar" desativado={!valores} aoTocar={() => valores && aoSalvar(valores, nome)} />
          <Botao titulo="Cancelar" variante="secundario" aoTocar={aoCancelar} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
