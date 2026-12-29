import { useEffect } from 'react';

import { useScan } from './ScanProvider';
import { useWifi } from './WifiProvider';

export function useScanInicial() {
  const scan = useScan();
  const { status } = useWifi();
  const pode = !!status && status.hasFineLocation && status.locationEnabled && status.wifiEnabled;
  const falta = pode && !scan.snapshot && !scan.erro;
  const { atualizar } = scan;
  useEffect(() => {
    if (falta) atualizar();
  }, [falta, atualizar]);
  return scan;
}
