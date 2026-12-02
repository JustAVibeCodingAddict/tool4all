import { converter, duracao, familia, tempo } from '../lib/video-core';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const file = (input as File[])[0];
  const dur = await duracao(file);
  const start = tempo(o.inicio, 0, 'início');
  const end = Math.min(dur, tempo(o.fim, dur, 'fim'));
  if (end <= start) throw new Error('O fim precisa ser depois do início.');
  const formato = await familia(file);
  // Sem recodificar quando o formato permite (a biblioteca copia os quadros); senão recodifica.
  const blob = await converter(file, { formato, trim: { start, end }, onProgress });
  onProgress(1, 'Pronto!');
  return [{ name: `video_cortado.${formato}`, blob }];
}
