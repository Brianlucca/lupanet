import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useAppAtivo() {
  const [ativo, setAtivo] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estado) => setAtivo(estado === 'active'));
    return () => assinatura.remove();
  }, []);
  return ativo;
}
