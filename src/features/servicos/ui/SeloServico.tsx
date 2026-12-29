import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';

import type { Servico } from '../lib/catalog';

export function SeloServico({ servico, tamanho = 40 }: { servico: Servico; tamanho?: number }) {
  const cor = servico.corTexto ?? '#FFFFFF';
  const icone = tamanho * 0.58;
  return (
    <View
      className="items-center justify-center border border-borda"
      style={{ width: tamanho, height: tamanho, borderRadius: tamanho * 0.3, backgroundColor: servico.cor }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {servico.icone?.familia === 'comunidade' && (
        <MaterialCommunityIcons
          name={servico.icone.nome as ComponentProps<typeof MaterialCommunityIcons>['name']}
          size={icone}
          color={cor}
        />
      )}
      {servico.icone?.familia === 'marcas' && <FontAwesome6 name={servico.icone.nome} size={icone * 0.9} color={cor} brand />}
      {!servico.icone && (
        <Text
          allowFontScaling={false}
          style={{ color: cor, fontWeight: '800', fontSize: tamanho * ((servico.sigla?.length ?? 1) > 2 ? 0.3 : 0.42) }}>
          {servico.sigla}
        </Text>
      )}
    </View>
  );
}
