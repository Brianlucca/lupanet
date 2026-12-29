import { MAX_SALTOS, SILENCIOS_PARA_PARAR, tracar } from './rota';

const mudo = { ip: null, ms: null, reached: false };

test('para ao chegar no destino', async () => {
  const vistos: number[] = [];
  const saltos = await tracar(
    async (ttl) => ({ ip: `10.0.0.${ttl}`, ms: ttl, reached: ttl === 3 }),
    (lista) => vistos.push(lista.length),
  );
  expect(saltos.map((s) => s.numero)).toEqual([1, 2, 3]);
  expect(vistos).toEqual([1, 2, 3]);
});

test('desiste depois de vários saltos mudos', async () => {
  expect(await tracar(async () => mudo, () => {})).toHaveLength(SILENCIOS_PARA_PARAR);
});

test('tem teto de saltos e pode ser cancelado', async () => {
  const sempre = async () => ({ ip: '10.0.0.1', ms: 1, reached: false });
  expect(await tracar(sempre, () => {})).toHaveLength(MAX_SALTOS);
  expect(await tracar(sempre, () => {}, () => false)).toHaveLength(0);
});
