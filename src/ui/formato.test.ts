import { redesVizinhas } from './formato';

test('concorda o plural das redes vizinhas', () => {
  expect([0, 1, 2].map(redesVizinhas)).toEqual(['nenhuma rede vizinha', '1 rede vizinha', '2 redes vizinhas']);
});
