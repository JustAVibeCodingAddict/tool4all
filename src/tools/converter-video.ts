import { converter, mp4SeDer, nomeBase } from '../lib/video-core';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const file = (input as File[])[0];
  const formato = o.para === 'webm' ? 'webm' : 'mp4';
  const aviso = formato === 'mp4' && (await mp4SeDer()) === 'webm' ? 'Aviso: este aparelho não cria o MP4 mais aceito (H.264); o MP4 pode não abrir no WhatsApp. ' : '';
  const blob = await converter(file, { formato, onProgress: (f, l) => onProgress(f, aviso + l) });
  onProgress(1, 'Pronto!');
  return [{ name: `${nomeBase(file)}.${formato}`, blob }];
}
