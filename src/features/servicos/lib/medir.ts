export const LIMITE_MS = 5000;
export const SIMULTANEOS = 5;

export async function medirSite(url: string, limiteMs = LIMITE_MS): Promise<number | null> {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), limiteMs);
  const inicio = Date.now();
  try {
    await fetch(url, { method: 'HEAD', cache: 'no-store', credentials: 'omit', signal: controle.signal });
    return Date.now() - inicio;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function emLotes<T>(itens: T[], limite: number, tarefa: (item: T) => Promise<void>): Promise<void> {
  const fila = [...itens];
  const trabalhador = async () => {
    for (let item = fila.shift(); item !== undefined; item = fila.shift()) await tarefa(item);
  };
  await Promise.all(Array.from({ length: Math.min(limite, itens.length) }, trabalhador));
}
