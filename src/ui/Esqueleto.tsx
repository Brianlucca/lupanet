import { View } from 'react-native';

export function Esqueleto({ linhas = 3 }: { linhas?: number }) {
  return (
    <View
      className="gap-3 rounded-cartao border border-borda bg-superficie p-4"
      accessible
      accessibilityLabel="Carregando">
      {Array.from({ length: linhas }, (_, i) => (
        <View key={i} className="h-5 rounded bg-borda" />
      ))}
    </View>
  );
}
