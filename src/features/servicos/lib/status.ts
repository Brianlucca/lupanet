export type Estado = 'ok' | 'lento' | 'falhou';

export interface Amostra {
  t: number;
  ms: number | null;
}

export const LENTO_SITE_MS = 1200;
export const LENTO_ROTEADOR_MS = 100;

export function estadoDe(ms: number | null, roteador = false): Estado {
  if (ms === null) return 'falhou';
  return ms > (roteador ? LENTO_ROTEADOR_MS : LENTO_SITE_MS) ? 'lento' : 'ok';
}

export interface Resumo {
  ultima: number | null;
  minimo: number | null;
  media: number | null;
  maximo: number | null;
  falhas: number;
  total: number;
}

export function resumir(amostras: Amostra[]): Resumo {
  const tempos = amostras.flatMap((a) => (a.ms === null ? [] : [a.ms]));
  const tem = tempos.length > 0;
  return {
    ultima: amostras.length ? amostras[amostras.length - 1].ms : null,
    minimo: tem ? Math.min(...tempos) : null,
    media: tem ? Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length) : null,
    maximo: tem ? Math.max(...tempos) : null,
    falhas: amostras.length - tempos.length,
    total: amostras.length,
  };
}

export interface Resultado {
  nome: string;
  estado: Estado;
}

export interface Diagnostico {
  tom: 'bom' | 'medio' | 'ruim';
  titulo: string;
  frase: string;
}

export function diagnosticar(roteador: Estado | null, servicos: Resultado[]): Diagnostico | null {
  if (!servicos.length) {
    if (!roteador) return null;
    return roteador === 'falhou'
      ? { tom: 'ruim', titulo: 'Problema no Wi-Fi', frase: 'O roteador não respondeu. Chegue mais perto ou reinicie o roteador.' }
      : { tom: roteador === 'ok' ? 'bom' : 'medio', titulo: 'Roteador respondendo', frase: 'Escolha serviços para testar a internet.' };
  }
  const falhas = servicos.filter((s) => s.estado === 'falhou');
  const lentos = servicos.filter((s) => s.estado === 'lento');
  const todos = falhas.length === servicos.length;

  if (falhas.length && roteador === 'falhou') {
    return {
      tom: 'ruim',
      titulo: 'Problema no Wi-Fi',
      frase: 'O roteador não respondeu. Chegue mais perto ou reinicie o roteador.',
    };
  }
  if (todos && (roteador === 'ok' || roteador === 'lento')) {
    return {
      tom: 'ruim',
      titulo: 'Problema no provedor',
      frase: 'O roteador responde, mas nada na internet. O provável é o provedor.',
    };
  }
  if (todos && servicos.length > 1) {
    return { tom: 'ruim', titulo: 'Nada respondeu', frase: 'Confira se há rede e se a internet está funcionando.' };
  }
  if (falhas.length === 1) {
    return {
      tom: 'medio',
      titulo: `Só ${falhas[0].nome} não respondeu`,
      frase: 'O provável é ser o próprio serviço, e não a sua internet.',
    };
  }
  if (falhas.length) {
    return {
      tom: 'medio',
      titulo: `${falhas.length} serviços sem resposta`,
      frase: 'O resto responde. Pode ser esses serviços ou o caminho até eles.',
    };
  }
  if (roteador === 'lento') {
    return { tom: 'medio', titulo: 'Wi-Fi lento', frase: 'O roteador está demorando a responder. O sinal pode estar fraco.' };
  }
  if (lentos.length) {
    return {
      tom: 'medio',
      titulo: lentos.length === 1 ? `${lentos[0].nome} está lento` : `${lentos.length} serviços lentos`,
      frase: 'Tudo respondeu, mas com demora.',
    };
  }
  return {
    tom: 'bom',
    titulo: 'Tudo respondendo',
    frase: roteador === 'falhou' ? 'A internet funciona; só o roteador não respondeu ao teste.' : 'Os serviços testados responderam bem.',
  };
}
