import { Text, View } from 'react-native';

import { channelOf } from '@/lib/channels';
import type { Network } from '@/types';
import { coresDasRedes, useCores } from '@/ui/cores';
import { nomeRede } from '@/ui/formato';
import { Icone } from '@/ui/Icone';
import { iconeSinal, qualidadeSinal, textoTom } from '@/ui/qualidade';
import { Texto } from '@/ui/Texto';

export function ListaRedes({ redes, minhaBssid }: { redes: Network[]; minhaBssid?: string | null }) {
  const cores = useCores();
  const marcas = coresDasRedes(redes, cores, minhaBssid);
  if (redes.length === 0) return <Texto>Nenhuma rede encontrada nesta banda.</Texto>;
  return redes.map((r) => {
    const minha = r.bssid === minhaBssid;
    const qualidade = qualidadeSinal(r.rssi);
    return (
      <View key={r.bssid} accessible className="flex-row items-center gap-3 border-t border-borda pt-2">
        <View className={`w-4 rounded-full ${minha ? 'h-2' : 'h-1'}`} style={{ backgroundColor: marcas.get(r.bssid) }} />
        <View className="flex-1">
          <Texto className={minha ? 'font-bold text-primaria' : 'font-semibold'}>
            {`${nomeRede(r.ssid)}${minha ? ' (sua rede)' : ''}`}
          </Texto>
          <Texto tipo="apoio">
            {`Canal ${channelOf(r.frequency)}, ${r.rssi} dBm, `}
            <Text className={textoTom[qualidade.tom]}>{qualidade.palavra}</Text>
          </Texto>
        </View>
        <Icone nome={iconeSinal(r.rssi)} cor={qualidade.tom} />
      </View>
    );
  });
}
