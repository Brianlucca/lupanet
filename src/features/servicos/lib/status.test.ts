import { diagnosticar, estadoDe, resumir, type Estado } from './status';

const servicos = (...estados: Estado[]) => estados.map((estado, i) => ({ nome: `S${i}`, estado }));

test('classifica a latência', () => {
  expect([null, 100, 1200, 1201].map((ms) => estadoDe(ms))).toEqual(['falhou', 'ok', 'ok', 'lento']);
  expect([100, 101].map((ms) => estadoDe(ms, true))).toEqual(['ok', 'lento']);
});

test('resume o histórico contando falhas', () => {
  const amostras = [10, null, 30, 21].map((ms, t) => ({ t, ms }));
  expect(resumir(amostras)).toEqual({ ultima: 21, minimo: 10, media: 20, maximo: 30, falhas: 1, total: 4 });
  expect(resumir([])).toEqual({ ultima: null, minimo: null, media: null, maximo: null, falhas: 0, total: 0 });
});

test('roteador sem resposta aponta o Wi-Fi', () => {
  expect(diagnosticar('falhou', servicos('falhou', 'falhou'))?.titulo).toBe('Problema no Wi-Fi');
  expect(diagnosticar('falhou', servicos('ok', 'falhou'))?.titulo).toBe('Problema no Wi-Fi');
  expect(diagnosticar('falhou', servicos('ok', 'ok'))?.titulo).toBe('Tudo respondendo');
});

test('roteador bom e tudo fora aponta o provedor', () => {
  expect(diagnosticar('ok', servicos('falhou', 'falhou'))?.titulo).toBe('Problema no provedor');
  expect(diagnosticar('lento', servicos('falhou'))?.titulo).toBe('Problema no provedor');
});

test('uma falha isolada aponta o serviço', () => {
  expect(diagnosticar('ok', servicos('ok', 'falhou'))?.titulo).toBe('Só S1 não respondeu');
  expect(diagnosticar(null, servicos('falhou'))?.titulo).toBe('Só S0 não respondeu');
  expect(diagnosticar('ok', servicos('ok', 'falhou', 'falhou'))?.titulo).toBe('2 serviços sem resposta');
});

test('sem roteador e tudo fora não culpa ninguém', () => {
  expect(diagnosticar(null, servicos('falhou', 'falhou'))?.titulo).toBe('Nada respondeu');
});

test('lentidão e tudo certo', () => {
  expect(diagnosticar('lento', servicos('ok'))?.titulo).toBe('Wi-Fi lento');
  expect(diagnosticar('ok', servicos('lento', 'ok'))?.titulo).toBe('S0 está lento');
  expect(diagnosticar('ok', servicos('ok'))?.tom).toBe('bom');
  expect(diagnosticar(null, [])).toBeNull();
});
