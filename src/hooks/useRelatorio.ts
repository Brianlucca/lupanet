import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';

import { reportHtml } from '@/lib/report';
import { verifiedIssues } from '@/lib/security';
import { listHistory } from '@/storage/history';
import { limparPdfs } from '@/storage/pdfs';
import { listRooms } from '@/storage/rooms';
import { listSpeedTests } from '@/storage/speed';

import { useScan } from './ScanProvider';
import { useNota } from './useNota';
import { useWifi } from './WifiProvider';

export function useRelatorio() {
  const { connection } = useWifi();
  const { redes, snapshot } = useScan();
  const nota = useNota();
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState(false);

  const gerar = async () => {
    setGerando(true);
    setErro(false);
    try {
      const [rooms, history, speedTests] = await Promise.all([
        listRooms(),
        listHistory(),
        listSpeedTests(),
      ]);
      const html = reportHtml({
        generatedAt: Date.now(),
        conn: connection,
        score: nota,
        securityIssues: connection && snapshot ? verifiedIssues(connection, redes) : null,
        rooms,
        history,
        speedTests,
      });
      limparPdfs();
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
    } catch {
      setErro(true);
    } finally {
      setGerando(false);
    }
  };

  return { gerar, gerando, erro };
}
