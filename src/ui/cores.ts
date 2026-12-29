import { useColorScheme } from 'react-native';

const claro = {
  fundo: '#F5F7FA',
  superficie: '#FFFFFF',
  borda: '#D9DFE8',
  texto: '#101724',
  textoSuave: '#4E5A6E',
  primaria: '#0B63CE',
  sobrePrimaria: '#FFFFFF',
  bom: '#0F7A43',
  medio: '#8A5A00',
  ruim: '#C0303B',
  series: ['#0B63CE', '#B4530A', '#7A3DB8', '#0F7A6C', '#B02A6B', '#5B6B00'],
};

const escuro: typeof claro = {
  fundo: '#0B1018',
  superficie: '#141B26',
  borda: '#273143',
  texto: '#EDF1F7',
  textoSuave: '#9AA6BA',
  primaria: '#5AA9FF',
  sobrePrimaria: '#06121F',
  bom: '#3DD68C',
  medio: '#F5B942',
  ruim: '#FF7A80',
  series: ['#5AA9FF', '#FF9F5A', '#BE96FF', '#4FD1BE', '#FF82BA', '#BCD246'],
};

export const coresMarca = { fundoClaro: '#0B63CE', fundoEscuro: '#0B1018', traco: '#FFFFFF', ponto: '#3DD68C' };

export const coresQr = { frente: '#000000', fundo: '#FFFFFF' };

export function coresDasRedes(redes: { bssid: string }[], cores: typeof claro, minhaBssid?: string | null) {
  const [, ...vizinhas] = cores.series;
  const outras = redes.filter((r) => r.bssid !== minhaBssid);
  const mapa = new Map(outras.map((r, i) => [r.bssid, vizinhas[i % vizinhas.length]]));
  if (minhaBssid) mapa.set(minhaBssid, cores.primaria);
  return mapa;
}

export function useCores() {
  return useColorScheme() === 'light' ? claro : escuro;
}
