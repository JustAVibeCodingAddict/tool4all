import { gravar } from '../lib/audio-gravar';
import { decode, encode } from '../lib/audio-core';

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
  let segundos = 0;
  const { blob, ext } = await gravar(stream, parar, ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'], (s) => { segundos = s; onProgress(0, `Gravando… ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`); });
  // O que o navegador grava (WebM no Android, MP4 no iPhone) vem sem a duração: o celular mostra horas, não deixa avançar e o iPhone trata como vídeo. MP3 toca em qualquer aparelho.
  onProgress(0.9, 'Preparando o arquivo… se a gravação for longa, pode levar alguns minutos.');
  try {
    // Converte em fluxo (aos pedaços): uma gravação de horas nunca fica inteira aberta na memória.
    const mb = await import('mediabunny');
    if (!(await mb.canEncodeAudio('mp3'))) (await import('@mediabunny/mp3-encoder')).registerMp3Encoder();
    const output = new mb.Output({ format: new mb.Mp3OutputFormat(), target: new mb.BufferTarget() });
    const conversion = await mb.Conversion.init({ audio: { bitrate: 96_000 }, input: new mb.Input({ source: new mb.BlobSource(blob), formats: mb.ALL_FORMATS }), output });
    if (!conversion.isValid) throw new Error('sem áudio');
    await conversion.execute();
    return [{ name: 'gravacao.mp3', blob: new Blob([(output.target as InstanceType<typeof mb.BufferTarget>).buffer!], { type: 'audio/mpeg' }) }];
  } catch { /* aparelho sem o leitor de áudio novo (ex.: iPhone antigo): tenta o jeito antigo */ }
  // Jeito antigo abre a gravação inteira na memória: só para gravações de até 10 min, para não derrubar a aba.
  if (segundos <= 10 * 60) {
    try {
      return [{ name: 'gravacao.mp3', blob: await encode(await decode(new File([blob], `gravacao.${ext}`, { type: blob.type })), 'mp3') }];
    } catch { /* entrega o original */ }
  }
  return [{ name: `gravacao.${ext}`, blob }]; // shortcut: sem conversão o arquivo sai no formato original; arrumar se aparecer aparelho que não gera MP3.
}
