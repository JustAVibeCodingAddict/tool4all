import { converter, familia } from '../lib/video-core';

export async function run(input: File[] | Record<string, unknown>, _o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const file = (input as File[])[0];
  const formato = await familia(file);
  const blob = await converter(file, { formato, audio: { discard: true }, onProgress });
  onProgress(1, 'Pronto!');
  return [{ name: `video_sem_som.${formato}`, blob }];
}
