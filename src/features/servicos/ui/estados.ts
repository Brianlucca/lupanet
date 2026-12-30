import type { NomeIcone } from '@/ui/Icone';
import type { Tom } from '@/ui/qualidade';

import type { Estado } from '../lib/status';

export const ESTADOS: Record<Estado, { palavra: string; tom: Tom; icone: NomeIcone }> = {
  ok: { palavra: 'OK', tom: 'bom', icone: 'check-circle' },
  lento: { palavra: 'Lento', tom: 'medio', icone: 'clock-alert' },
  falhou: { palavra: 'Sem resposta', tom: 'ruim', icone: 'close-circle' },
};
