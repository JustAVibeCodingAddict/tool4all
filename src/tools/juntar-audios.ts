import { decode, concat, encode } from '../lib/audio-core';

export async function run(input: File[] | Record<string, unknown>, _o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  if (files.length < 2) throw new Error('Escolha pelo menos 2 áudios para juntar.');
  const parts = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / (files.length + 1), `Lendo ${i + 1} de ${files.length}…`);
    parts.push(await decode(f));
  }
  onProgress(files.length / (files.length + 1), 'Juntando e criando o MP3…');
  const blob = await encode(concat(parts), 'mp3');
  onProgress(1, 'Pronto!');
  return [{ name: 'audios_juntos.mp3', blob }];
}
