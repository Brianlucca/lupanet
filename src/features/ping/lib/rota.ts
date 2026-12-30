import type { TraceHop } from '@/types';

export const MAX_SALTOS = 30;
export const SILENCIOS_PARA_PARAR = 5;

export interface Salto extends TraceHop {
  numero: number;
}

export async function tracar(
  salto: (ttl: number) => Promise<TraceHop>,
  aoSalto: (saltos: Salto[]) => void,
  continuar: () => boolean = () => true,
): Promise<Salto[]> {
  const saltos: Salto[] = [];
  let silencios = 0;
  for (let numero = 1; numero <= MAX_SALTOS && continuar(); numero++) {
    const resposta = await salto(numero);
    if (!continuar()) break;
    saltos.push({ numero, ...resposta });
    aoSalto([...saltos]);
    silencios = resposta.ip === null ? silencios + 1 : 0;
    if (resposta.reached || silencios >= SILENCIOS_PARA_PARAR) break;
  }
  return saltos;
}
