import { fromGithub, isNewer, percent, releaseUrl } from './version';

const URL_OK = 'https://github.com/Brianlucca/lupanet/releases/download/v1.2.0/lupanet.apk';

test('compara número a número', () => {
  expect(isNewer('1.10.0', '1.9.0')).toBe(true);
  expect(isNewer('1.1', '1.1.0')).toBe(false);
  expect(isNewer('1.0.0', '1.1.0')).toBe(false);
  expect(isNewer('2.0.0-beta', '1.0.0')).toBe(false);
});

test.each([
  'http://github.com/Brianlucca/lupanet/releases/latest',
  'https://github.com.evil.com/Brianlucca/lupanet/releases/latest',
  'https://evil.com/Brianlucca/lupanet/releases/latest',
  'https://user@github.com/Brianlucca/lupanet/releases/latest',
  'https://github.com:8443/Brianlucca/lupanet/releases/latest',
  'https://github.com/outro/lupanet/releases/latest',
  'https://github.com/Brianlucca/lupanet/releases/../../../outro',
  'isto não é endereço',
  null,
])('recusa %s', (url) => {
  expect(releaseUrl(url)).toBeNull();
});

test('lê a última release do GitHub', () => {
  const assets = [{ name: 'outro.txt' }, { name: 'lupanet.apk', browser_download_url: URL_OK }];
  expect(fromGithub({ tag_name: 'v1.2.0', assets })).toEqual({ version: '1.2.0', url: URL_OK });
  expect(fromGithub({ tag_name: 'v1.2.0', assets: [] })).toBeNull();
  expect(fromGithub({ tag_name: 'nightly', assets })).toBeNull();
  expect(
    fromGithub({ tag_name: 'v1.2.0', assets: [{ name: 'lupanet.apk', browser_download_url: 'https://evil.com/a' }] }),
  ).toBeNull();
  expect(fromGithub({ message: 'Not Found' })).toBeNull();
});

test('calcula a porcentagem só quando o tamanho é conhecido', () => {
  expect(percent(50, 200)).toBe(25);
  expect(percent(300, 200)).toBe(100);
  expect(percent(10, -1)).toBeNull();
  expect(percent(0, 0)).toBeNull();
});
