import { decode, gain, encode } from '../lib/audio-core';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const pct = Number(o.porcentagem);
  if (!(pct >= 0 && pct <= 1000)) throw new Error('Escreva uma porcentagem entre 0 e 1000. Exemplo: 200 deixa o dobro de alto; 50 deixa pela metade.');
  onProgress(0.1, 'Lendo o áudio…');
  const buf = await decode((input as File[])[0]);
  onProgress(0.5, 'Ajustando o volume…');
  const blob = await encode(gain(buf, pct / 100), 'mp3');
  onProgress(1, 'Pronto!');
  return [{ name: 'audio_volume.mp3', blob }];
}
