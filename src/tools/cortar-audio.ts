import { cortarMp3 } from '../lib/audio-core';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  onProgress(0.1, 'Cortando…');
  const blob = await cortarMp3((input as File[])[0], String(o.inicio ?? ''), String(o.fim ?? ''));
  onProgress(1, 'Pronto!');
  return [{ name: 'audio_cortado.mp3', blob }];
}
