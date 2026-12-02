import { cortarMp3 } from '../lib/audio-core';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  onProgress(0.1, 'Fazendo o toque…');
  const blob = await cortarMp3((input as File[])[0], String(o.inicio ?? ''), String(o.fim ?? ''), 30);
  onProgress(1, 'Pronto!');
  return [{ name: 'toque.mp3', blob }];
}
