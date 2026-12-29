import { Text, type TextProps } from 'react-native';

const estilos = {
  titulo: 'text-titulo font-bold text-texto',
  secao: 'text-secao font-semibold text-texto',
  corpo: 'text-corpo text-texto',
  apoio: 'text-apoio text-texto-suave',
};

export function Texto({ tipo = 'corpo', className = '', ...props }: TextProps & { tipo?: keyof typeof estilos }) {
  return <Text className={`${estilos[tipo]} ${className}`} {...props} />;
}
