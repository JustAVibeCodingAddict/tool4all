import { gravar } from '../lib/audio-gravar';

/** Pede o microfone e grava até `input.parar` disparar. Chame só depois de um clique da pessoa. */
export async function run(input: File[] | Record<string, unknown>, _o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const { parar } = input as { parar: AbortSignal };
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    const nome = (e as DOMException).name;
    throw new Error(nome === 'NotFoundError' ? 'Não achei nenhum microfone neste aparelho.' : 'Sem permissão para usar o microfone. Clique no cadeado ao lado do endereço do site, libere o microfone e tente de novo.');
  }
  const { blob, ext } = await gravar(stream, parar, ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'], (s) => onProgress(0, `Gravando… ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`));
  return [{ name: `gravacao.${ext}`, blob }];
}
