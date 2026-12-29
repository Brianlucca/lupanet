import { validarEndereco } from './endereco';

test('aceita nomes e IPs', () => {
  const bons = ['google.com', ' Meu-Site.com.br ', 'roteador', '8.8.8.8', '192.168.0.1', '::1', '2606:4700:4700::1111', '::ffff:1.2.3.4'];
  expect(bons.map(validarEndereco)).toEqual(bons.map((b) => b.trim().toLowerCase()));
});

test('recusa o que não é nome nem IP', () => {
  const ruins = [
    '',
    '   ',
    '-t 1',
    '-google.com',
    'google.com; reboot',
    'google.com && ls',
    '$(id)',
    'https://google.com',
    'google.com/caminho',
    'google.com:443',
    'a b.com',
    '999.1.1.1',
    '1.2.3',
    '01.2.3.4',
    '1:::2',
    '1:2:3:4:5:6:7:8:9',
    'fe80::1%wlan0',
    'a..b',
    `${'a'.repeat(64)}.com`,
  ];
  expect(ruins.filter((r) => validarEndereco(r) !== null)).toEqual([]);
});
