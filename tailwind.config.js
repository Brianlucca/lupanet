const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        fundo: c('fundo'),
        superficie: c('superficie'),
        borda: c('borda'),
        texto: c('texto'),
        'texto-suave': c('texto-suave'),
        primaria: c('primaria'),
        'sobre-primaria': c('sobre-primaria'),
        bom: c('bom'),
        medio: c('medio'),
        ruim: c('ruim'),
        'serie-1': c('serie-1'),
        'serie-2': c('serie-2'),
        'serie-3': c('serie-3'),
        'serie-4': c('serie-4'),
        'serie-5': c('serie-5'),
        'serie-6': c('serie-6'),
      },
      borderRadius: { botao: '12px', cartao: '16px' },
      fontSize: {
        apoio: ['13px', '18px'],
        corpo: ['15px', '22px'],
        secao: ['17px', '24px'],
        titulo: ['22px', '28px'],
        leitura: ['64px', '72px'],
      },
    },
  },
  plugins: [],
};
