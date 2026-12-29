import { emptyDraft, readingFromMessage, speedSummary, valuesFromDraft } from './speed';
import { loadScripts, readScript, sameSite } from './speedScripts';

test('lê valores da página e converte unidades', () => {
  const message = JSON.stringify({ download: '1.2 Gbps', upload: '54,0 mbps', ping: '7 ms', bufferbloat: '+114 ms' });
  expect(readingFromMessage(message).draft).toEqual({ download: '1200', upload: '54', ping: '7', bufferbloat: '114' });
});

test('descarta texto suspeito, unidade errada e valor fora da faixa', () => {
  const message = JSON.stringify({ download: '<script>', upload: '99999 Mbps', ping: '7 Mbps', bufferbloat: 12 });
  expect(readingFromMessage(message).draft).toEqual(emptyDraft);
  expect(readingFromMessage('nada').draft).toEqual(emptyDraft);
  expect(readingFromMessage('null').draft).toEqual(emptyDraft);
});

test('formulário exige download, upload e ping válidos', () => {
  const draft = { download: '465,4', upload: '54', ping: '7', bufferbloat: '' };
  const values = valuesFromDraft(draft);
  expect(values).toEqual({ download: 465.4, upload: 54, ping: 7, bufferbloat: null });
  expect(speedSummary(values!)).toBe('↓ 465,4 Mbps, ↑ 54 Mbps, ping 7 ms');
  expect(valuesFromDraft({ ...draft, ping: '' })).toBeNull();
  expect(valuesFromDraft({ ...draft, bufferbloat: 'x' })).toBeNull();
  expect(valuesFromDraft({ ...draft, download: '-1' })).toBeNull();
});

test('só aceita leitura do próprio site e os scripts são válidos', () => {
  expect(sameSite('https://fast.com/pt/', 'https://fast.com/pt/')).toBe(true);
  expect(sameSite('https://minhaconexao.com.br/result/1', 'https://www.minhaconexao.com.br')).toBe(true);
  expect(sameSite('https://fast.com.evil.test/', 'https://fast.com')).toBe(false);
  for (const id of ['fast', 'cloudflare', 'waveform', 'minhaconexao', 'outro']) {
    expect(() => new Function(readScript(id))).not.toThrow();
  }
  expect(() => new Function(loadScripts.fast!)).not.toThrow();
});

test('usa o texto visível como reserva', () => {
  const texto = 'Download\nDownload determines how fast your network is.\n312\nMbps\nUpload\n48,5 Mbps\nLatency\n12 ms\n40 ms';
  expect(readingFromMessage(JSON.stringify({ texto })).draft).toEqual({ download: '312', upload: '48,5', ping: '12', bufferbloat: '' });
  const vazio = 'Download\n-\nUpload\n-\nLatency\n-\n1 ms';
  expect(readingFromMessage(JSON.stringify({ texto: vazio })).draft).toEqual(emptyDraft);
});

test('não troca pelo texto um valor que o site ainda está medindo', () => {
  const message = JSON.stringify({ upload: '', andamento: true, texto: 'Upload\nVelocidade\n450 Mbps' });
  expect(readingFromMessage(message)).toEqual({ draft: emptyDraft, running: true });
});

test('calcula o bufferbloat pela latência com a rede ocupada', () => {
  const message = JSON.stringify({ ping: '3 ms', carregada: ['57 ms', '20 ms'] });
  expect(readingFromMessage(message).draft.bufferbloat).toBe('54');
});

test('recusa número com separador de milhar em Mbps e Gbps', () => {
  for (const download of ['1,000 Mbps', '1.000 Mbps', '1.250 Gbps']) {
    expect(readingFromMessage(JSON.stringify({ download })).draft.download).toBe('');
  }
  expect(readingFromMessage(JSON.stringify({ download: '1,25 Gbps' })).draft.download).toBe('1250');
});

function element(text: string, classes: string[] = [], visible = true) {
  return {
    textContent: text,
    offsetParent: visible ? {} : null,
    classList: { contains: (name: string) => classes.includes(name) },
    click: jest.fn(),
  };
}

function runFast(elements: Record<string, ReturnType<typeof element>>, texto: string, page: object = {}) {
  let message = '';
  const window = { ...page, ReactNativeWebView: { postMessage: (value: string) => (message = value) } };
  const document = { getElementById: (id: string) => elements[id] ?? null, body: { innerText: texto } };
  new Function('window', 'document', 'setTimeout', readScript('fast'))(window, document, (run: () => void) => run());
  return { ...readingFromMessage(message), window };
}

const units = { 'speed-units': element('Mbps'), 'upload-units': element('Mbps'), 'latency-units': element('ms') };
const finished = {
  ...units,
  'speed-value': element('400', ['succeeded']),
  'latency-value': element('4', ['succeeded']),
};

test('preenche o upload visível mesmo sem o site marcar como concluído', () => {
  const reading = runFast({ ...finished, 'upload-value': element('270') }, '');
  expect(reading.draft.upload).toBe('270');
  expect(reading.running).toBe(false);
});

test('avisa que está rodando só enquanto o indicador do site mostra andamento', () => {
  const indicator = element('', ['in-progress']);
  const reading = runFast({ ...finished, 'upload-value': element('90'), 'speed-progress-indicator': indicator }, '');
  expect(reading.draft.upload).toBe('90');
  expect(reading.running).toBe(true);
});

test('usa o texto da página se o upload do site não estiver acessível', () => {
  const reading = runFast({ ...finished, 'upload-value': element('0', [], false) }, 'Upload\n48 Mbps');
  expect(reading.draft.upload).toBe('48');
});

test('não fica preso em andamento se abrir os detalhes falhar', () => {
  const more = element('Mostrar mais informações');
  const page = { ...finished, 'upload-value': element('0', [], false), 'show-more-details-link': more };
  const first = runFast(page, '');
  expect(first.running).toBe(true);
  expect(more.click).toHaveBeenCalledTimes(1);
  expect(runFast(page, '', first.window).running).toBe(false);
});
