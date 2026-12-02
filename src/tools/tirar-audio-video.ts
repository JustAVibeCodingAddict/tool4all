import { abrir, converter } from '../lib/video-core';

export async function run(input: File[] | Record<string, unknown>, _o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const file = (input as File[])[0];
  const { input: inp } = await abrir(file);
  if (!(await inp.getPrimaryAudioTrack())) throw new Error('Este vídeo não tem som, então não há áudio para tirar.');
  const blob = await converter(file, { formato: 'mp3', video: { discard: true }, onProgress });
  onProgress(1, 'Pronto!');
  return [{ name: 'audio_do_video.mp3', blob }];
}
