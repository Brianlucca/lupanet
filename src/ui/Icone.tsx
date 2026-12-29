import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

import { useCores } from './cores';

export type NomeIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type CorIcone = 'texto' | 'textoSuave' | 'primaria' | 'sobrePrimaria' | 'bom' | 'medio' | 'ruim';

export function Icone({ nome, cor = 'textoSuave', tamanho = 24 }: { nome: NomeIcone; cor?: CorIcone; tamanho?: number }) {
  const cores = useCores();
  return (
    <MaterialCommunityIcons
      name={nome}
      size={tamanho}
      color={cores[cor]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
