import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function useGuardado<T>(carregar: () => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState(false);
  const recarregar = useCallback(
    () =>
      carregar()
        .then((valor) => {
          setDados(valor);
          setErro(false);
        })
        .catch(() => setErro(true)),
    [carregar],
  );
  useFocusEffect(
    useCallback(() => {
      recarregar();
    }, [recarregar]),
  );
  return { dados, erro, recarregar };
}
