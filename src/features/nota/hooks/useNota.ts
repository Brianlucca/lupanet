import { useMemo } from 'react';

import { score } from '@/features/nota/lib/score';
import { useScan } from '@/features/wifi/hooks/ScanProvider';
import { useWifi } from '@/features/wifi/hooks/WifiProvider';

export function useNota() {
  const { connection, ultimoPing } = useWifi();
  const { redes, snapshot } = useScan();
  return useMemo(
    () => (connection && snapshot ? score({ conn: connection, networks: redes, stats: ultimoPing ?? undefined }) : null),
    [connection, snapshot, redes, ultimoPing],
  );
}
