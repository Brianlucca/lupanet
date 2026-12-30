import { emLotes, medirSite } from './medir';

afterEach(() => jest.restoreAllMocks());

test('qualquer resposta HTTP conta como serviço no ar', async () => {
  const pedido = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ status: 403 } as Response);
  expect(await medirSite('https://exemplo.com')).toEqual(expect.any(Number));
  expect(pedido.mock.calls[0][1]).toMatchObject({ method: 'HEAD', credentials: 'omit' });
});

test('erro e tempo limite viram sem resposta', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('rede'));
  expect(await medirSite('https://exemplo.com')).toBeNull();
  jest.spyOn(globalThis, 'fetch').mockImplementation(
    (_, opcoes) => new Promise((_resolve, reject) => opcoes?.signal?.addEventListener('abort', () => reject(new Error('limite')))),
  );
  expect(await medirSite('https://exemplo.com', 10)).toBeNull();
});

test('respeita o limite de testes ao mesmo tempo', async () => {
  let ativos = 0;
  let pico = 0;
  const feitos: number[] = [];
  await emLotes([1, 2, 3, 4, 5], 2, async (n) => {
    pico = Math.max(pico, ++ativos);
    await new Promise((resolve) => setTimeout(resolve, 1));
    ativos--;
    feitos.push(n);
  });
  expect(pico).toBe(2);
  expect(feitos.sort()).toEqual([1, 2, 3, 4, 5]);
});
