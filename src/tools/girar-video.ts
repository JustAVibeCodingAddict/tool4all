import { converter, familia } from '../lib/video-core';

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const file = (input as File[])[0];
  const rotate = Number(o.graus);
  if (![90, 180, 270].includes(rotate)) throw new Error('Escolha quanto girar.');
  const formato = await familia(file);
  // No MP4 o giro vai só como anotação no arquivo (rápido); no WEBM os quadros são refeitos.
  const blob = await converter(file, { formato, video: { rotate }, onProgress });
  onProgress(1, 'Pronto!');
  return [{ name: `video_girado.${formato}`, blob }];
}
