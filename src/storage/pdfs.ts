import { Directory, Paths } from 'expo-file-system';

export function limparPdfs(): void {
  try {
    const pasta = new Directory(Paths.cache, 'Print');
    if (pasta.exists) pasta.delete();
  } catch {
    return;
  }
}
