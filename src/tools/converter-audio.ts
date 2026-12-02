import { decode, encode, type Formato } from '../lib/audio-core';
import { baseName } from '../lib/audio-math';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  const formato = (o.formato as Formato) || 'mp3';
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Convertendo ${i + 1} de ${files.length}…`);
    out.push({ name: `${baseName(f.name)}.${formato}`, blob: await encode(await decode(f), formato) });
  }
  onProgress(1, 'Pronto!');
  return out;
}
