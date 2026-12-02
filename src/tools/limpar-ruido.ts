import { decode, encode } from '../lib/audio-core';
import workletUrl from '@sapphi-red/web-noise-suppressor/rnnoiseWorklet.js?url';
import wasmUrl from '@sapphi-red/web-noise-suppressor/rnnoise.wasm?url';
import simdUrl from '@sapphi-red/web-noise-suppressor/rnnoise_simd.wasm?url';

const RATE = 48000; // o RNNoise só funciona em 48 kHz

export async function run(input: File[] | Record<string, unknown>, _o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  onProgress(0.05, 'Lendo o áudio…');
  const buf = await decode((input as File[])[0], RATE);
  onProgress(0.2, 'Preparando a limpeza…');
  const { loadRnnoise, RnnoiseWorkletNode } = await import('@sapphi-red/web-noise-suppressor');
  const wasmBinary = await loadRnnoise({ url: wasmUrl, simdUrl });
  const ctx = new OfflineAudioContext(buf.numberOfChannels, buf.length, RATE);
  await ctx.audioWorklet.addModule(workletUrl);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const node = new RnnoiseWorkletNode(ctx as unknown as AudioContext, { maxChannels: buf.numberOfChannels, wasmBinary });
  src.connect(node); node.connect(ctx.destination); src.start();
  onProgress(0.3, 'Limpando o ruído… (pode demorar um pouco)');
  const limpo = await ctx.startRendering();
  node.destroy();
  onProgress(0.9, 'Criando o MP3…');
  const blob = await encode(limpo, 'mp3');
  onProgress(1, 'Pronto!');
  return [{ name: 'audio_limpo.mp3', blob }];
}
