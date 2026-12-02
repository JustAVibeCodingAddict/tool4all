// Decodificar e codificar áudio no navegador (nada sai do aparelho). Roda na tela principal (Web Audio).
import { softLimit, parseTime, formatTime } from './audio-math';

export type Formato = 'mp3' | 'wav' | 'ogg' | 'm4a';
const RATE = 44100;

const erroLer = () => new Error('Não consegui abrir este áudio. Confira se o arquivo não está danificado. Se veio do WhatsApp e você usa o Safari, tente abrir este site no Chrome ou no Firefox.');

/** Passa o áudio para outra taxa (ex.: 48000) usando o próprio navegador. */
export async function resample(buf: AudioBuffer, rate: number): Promise<AudioBuffer> {
  if (buf.sampleRate === rate) return buf;
  const ctx = new OfflineAudioContext(buf.numberOfChannels, Math.ceil(buf.duration * rate), rate);
  const src = ctx.createBufferSource();
  src.buffer = buf; src.connect(ctx.destination); src.start();
  return ctx.startRendering();
}

export function concat(parts: AudioBuffer[]): AudioBuffer {
  const ch = Math.min(2, Math.max(...parts.map((p) => p.numberOfChannels)));
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new AudioBuffer({ length: Math.max(1, total), numberOfChannels: ch, sampleRate: parts[0].sampleRate });
  let at = 0;
  for (const p of parts) {
    for (let c = 0; c < ch; c++) out.getChannelData(c).set(p.getChannelData(Math.min(c, p.numberOfChannels - 1)), at);
    at += p.length;
  }
  return out;
}

export function slice(buf: AudioBuffer, start: number, end: number): AudioBuffer {
  const a = Math.max(0, Math.round(start * buf.sampleRate));
  const b = Math.min(buf.length, Math.round(end * buf.sampleRate));
  const out = new AudioBuffer({ length: Math.max(1, b - a), numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) out.getChannelData(c).set(buf.getChannelData(c).subarray(a, b));
  return out;
}

/** Abre qualquer áudio. 1º o navegador; se não souber (ex.: Opus no Safari), tenta o mediabunny. */
export async function decode(file: File, rate = RATE): Promise<AudioBuffer> {
  try {
    const raw = await file.arrayBuffer();
    return await new OfflineAudioContext(2, 1, rate).decodeAudioData(raw);
  } catch { /* tenta o outro jeito */ }
  try {
    const { Input, BlobSource, ALL_FORMATS, AudioBufferSink } = await import('mediabunny');
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
    const track = await input.getPrimaryAudioTrack();
    if (!track || !(await track.canDecode())) throw erroLer();
    const parts: AudioBuffer[] = [];
    for await (const { buffer } of new AudioBufferSink(track).buffers()) parts.push(buffer);
    if (!parts.length) throw erroLer();
    return await resample(concat(parts), rate);
  } catch {
    throw erroLer();
  }
}

/** Muda o volume por `fator` e segura os picos (sem estourar). */
export function gain(buf: AudioBuffer, fator: number): AudioBuffer {
  const out = new AudioBuffer({ length: buf.length, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const a = buf.getChannelData(c), b = out.getChannelData(c);
    for (let i = 0; i < a.length; i++) b[i] = softLimit(a[i] * fator);
  }
  return out;
}

const CODEC = { mp3: 'mp3', wav: 'pcm-s16', ogg: 'opus', m4a: 'aac' } as const;
const MIME = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4' };

export async function encode(buf: AudioBuffer, formato: Formato): Promise<Blob> {
  const mb = await import('mediabunny');
  if (formato === 'mp3' && !(await mb.canEncodeAudio('mp3'))) (await import('@mediabunny/mp3-encoder')).registerMp3Encoder();
  const codec = CODEC[formato];
  if (!(await mb.canEncodeAudio(codec, { numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate }))) {
    throw new Error(`Este navegador não consegue criar arquivos ${formato.toUpperCase()}. Escolha MP3 ou WAV, ou tente no Chrome.`);
  }
  const format = { mp3: () => new mb.Mp3OutputFormat(), wav: () => new mb.WavOutputFormat(), ogg: () => new mb.OggOutputFormat(), m4a: () => new mb.Mp4OutputFormat() }[formato]();
  const target = new mb.BufferTarget();
  const output = new mb.Output({ format, target });
  const source = new mb.AudioBufferSource({ codec, bitrate: 128_000 });
  output.addAudioTrack(source);
  await output.start();
  await source.add(buf);
  source.close();
  await output.finalize();
  return new Blob([target.buffer!], { type: MIME[formato] });
}

/** Corta de `inicio` a `fim` (textos mm:ss; fim vazio = até o final) e devolve MP3. `max` = limite em segundos. */
export async function cortarMp3(file: File, inicio: string, fim: string, max?: number): Promise<Blob> {
  const a = inicio.trim() ? parseTime(inicio) : 0;
  const buf = await decode(file);
  const b = fim.trim() ? parseTime(fim) : buf.duration;
  if (Number.isNaN(a) || Number.isNaN(b)) throw new Error('Não entendi o tempo. Escreva como minutos:segundos, por exemplo 0:30 ou 1:05.');
  if (a >= buf.duration) throw new Error(`O início passa do fim do áudio, que tem ${formatTime(buf.duration)}.`);
  if (b <= a) throw new Error('O fim precisa ser depois do início.');
  if (max && Math.min(b, buf.duration) - a > max + 0.05) throw new Error(`O trecho passa de ${max} segundos. Escolha um trecho menor.`);
  return encode(slice(buf, a, b), 'mp3');
}
