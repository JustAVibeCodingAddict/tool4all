import { decode, encode } from '../lib/audio-core';

export async function run(input: File[] | Record<string, unknown>, _o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Convertendo ${i + 1} de ${files.length}…`);
    const blob = await encode(await decode(f), 'mp3');
    out.push({ name: files.length > 1 ? `audio_whatsapp_${i + 1}.mp3` : 'audio_whatsapp.mp3', blob });
  }
  onProgress(1, 'Pronto!');
  return out;
}
