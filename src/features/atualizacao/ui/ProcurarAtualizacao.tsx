import { useState } from 'react';

import { canUpdate, checkUpdate, type Check } from '@/features/atualizacao/hooks/useAtualizacao';
import { Botao } from '@/ui/Botao';
import { Texto } from '@/ui/Texto';

import { AvisoAtualizacao } from './AvisoAtualizacao';

const RESULTADOS: Record<Check, string> = {
  found: '',
  current: 'Você já está na versão mais recente.',
  failed: 'Não deu para verificar agora. Confira a internet e tente de novo.',
};

export function ProcurarAtualizacao() {
  const [procurando, setProcurando] = useState(false);
  const [resultado, setResultado] = useState<Check | null>(null);
  if (!canUpdate()) return <Texto tipo="apoio">A atualização pelo app só funciona no app instalado.</Texto>;

  const procurar = async () => {
    setProcurando(true);
    setResultado(null);
    setResultado(await checkUpdate());
    setProcurando(false);
  };

  return (
    <>
      <AvisoAtualizacao />
      <Botao
        titulo={procurando ? 'Procurando...' : 'Procurar atualização'}
        variante="secundario"
        aoTocar={procurar}
        desativado={procurando}
      />
      {resultado && !!RESULTADOS[resultado] && (
        <Texto tipo="apoio" accessibilityLiveRegion="polite">
          {RESULTADOS[resultado]}
        </Texto>
      )}
    </>
  );
}
