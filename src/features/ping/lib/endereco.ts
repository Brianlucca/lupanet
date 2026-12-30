const PARTE = /^[a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?$/;
const GRUPO = /^[0-9a-f]{1,4}$/;

function ipv4(texto: string): boolean {
  const partes = texto.split('.');
  return partes.length === 4 && partes.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255);
}

function ipv6(texto: string): boolean {
  const metades = texto.split('::');
  if (metades.length > 2) return false;
  const grupos = metades.flatMap((m) => (m ? m.split(':') : []));
  const temV4 = grupos.length > 0 && grupos[grupos.length - 1].includes('.');
  if (temV4 && !ipv4(grupos.pop()!)) return false;
  if (!grupos.every((g) => GRUPO.test(g))) return false;
  const total = grupos.length + (temV4 ? 2 : 0);
  return metades.length === 2 ? total < 8 : total === 8;
}

function nome(texto: string): boolean {
  const sem = texto.endsWith('.') ? texto.slice(0, -1) : texto;
  const partes = sem.split('.');
  return sem.length <= 253 && partes.every((p) => PARTE.test(p)) && !/^\d+$/.test(partes[partes.length - 1]);
}

export function validarEndereco(digitado: string): string | null {
  const texto = digitado.trim().toLowerCase();
  if (!texto || texto.length > 254) return null;
  if (texto.includes(':')) return ipv6(texto) ? texto : null;
  return ipv4(texto) || nome(texto) ? texto : null;
}
