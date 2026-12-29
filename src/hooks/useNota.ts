import { useMemo } from 'react';

import { score } from '@/lib/score';

import { useScan } from './ScanProvider';
import { useWifi } from './WifiProvider';

export function useNota() {
  const { connection, ultimoPing } = useWifi();
  const { redes, snapshot } = useScan();
  return useMemo(
    () => (connection && snapshot ? score({ conn: connection, networks: redes, stats: ultimoPing ?? undefined }) : null),
    [connection, snapshot, redes, ultimoPing],
  );
}
