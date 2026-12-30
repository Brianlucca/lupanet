import { diagnosticar, estadoDe } from '../lib/status';
import { useServicos } from './ServicosProvider';

export function useDiagnostico() {
  const { visiveis, atual, roteador, ocupado, mudouRede } = useServicos();
  if (ocupado || mudouRede) return null;
  const resultados = visiveis.flatMap((s) =>
    atual[s.id] ? [{ nome: s.nome, estado: estadoDe(atual[s.id].ms) }] : [],
  );
  return diagnosticar(roteador ? estadoDe(roteador.ms, true) : null, resultados);
}
