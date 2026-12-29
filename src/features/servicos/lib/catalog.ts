export interface Marca {
  familia: 'comunidade' | 'marcas';
  nome: string;
}

export interface Servico {
  id: string;
  nome: string;
  url: string | null;
  cor: string;
  corTexto?: string;
  icone?: Marca;
  sigla?: string;
}

export const ID_ROTEADOR = 'roteador';

const mci = (nome: string): Marca => ({ familia: 'comunidade', nome });
const marca = (nome: string): Marca => ({ familia: 'marcas', nome });

export const ROTEADOR: Servico = { id: ID_ROTEADOR, nome: 'Roteador', url: null, cor: '#475569', icone: mci('router-wireless') };

export const SERVICOS: Servico[] = [
  { id: 'google', nome: 'Google', url: 'https://www.google.com', cor: '#1A73E8', icone: mci('google') },
  { id: 'whatsapp', nome: 'WhatsApp', url: 'https://web.whatsapp.com', cor: '#128C4B', icone: mci('whatsapp') },
  { id: 'instagram', nome: 'Instagram', url: 'https://www.instagram.com', cor: '#C13584', icone: mci('instagram') },
  { id: 'youtube', nome: 'YouTube', url: 'https://www.youtube.com', cor: '#D60000', icone: mci('youtube') },
  { id: 'netflix', nome: 'Netflix', url: 'https://www.netflix.com', cor: '#B1060F', icone: mci('netflix') },
  { id: 'facebook', nome: 'Facebook', url: 'https://www.facebook.com', cor: '#1669D6', icone: mci('facebook') },
  { id: 'x', nome: 'X', url: 'https://x.com', cor: '#111111', icone: marca('x-twitter') },
  { id: 'tiktok', nome: 'TikTok', url: 'https://www.tiktok.com', cor: '#111111', icone: marca('tiktok') },
  { id: 'telegram', nome: 'Telegram', url: 'https://web.telegram.org', cor: '#1C7DB5', icone: marca('telegram') },
  { id: 'discord', nome: 'Discord', url: 'https://discord.com', cor: '#4752C4', icone: marca('discord') },
  { id: 'spotify', nome: 'Spotify', url: 'https://open.spotify.com', cor: '#117A37', icone: mci('spotify') },
  { id: 'nubank', nome: 'Nubank', url: 'https://nubank.com.br', cor: '#820AD1', sigla: 'N' },
  { id: 'itau', nome: 'Itaú', url: 'https://www.itau.com.br', cor: '#B85000', sigla: 'It' },
  { id: 'bradesco', nome: 'Bradesco', url: 'https://banco.bradesco', cor: '#B50A32', sigla: 'Br' },
  { id: 'bb', nome: 'Banco do Brasil', url: 'https://www.bb.com.br', cor: '#F9DD16', corTexto: '#0038A8', sigla: 'BB' },
  { id: 'caixa', nome: 'Caixa', url: 'https://www.caixa.gov.br', cor: '#005CA9', sigla: 'Cx' },
  { id: 'santander', nome: 'Santander', url: 'https://www.santander.com.br', cor: '#C40000', sigla: 'S' },
  { id: 'inter', nome: 'Inter', url: 'https://inter.co', cor: '#B34E00', sigla: 'In' },
  { id: 'picpay', nome: 'PicPay', url: 'https://picpay.com', cor: '#0E7A45', sigla: 'PP' },
  { id: 'govbr', nome: 'gov.br', url: 'https://www.gov.br', cor: '#1351B4', sigla: 'gov' },
];

export const TODOS: Servico[] = [ROTEADOR, ...SERVICOS];

export const buscarServico = (id: string) => TODOS.find((s) => s.id === id);

export const enderecoDe = (servico: Servico) => servico.url?.replace('https://', '') ?? null;
