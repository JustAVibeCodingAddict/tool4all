// Ler e gravar vídeo no navegador com WebCodecs (mediabunny). Nada sai do aparelho. Funciona em Web Worker.
import { parseTime } from './audio-math';

type MB = typeof import('mediabunny');
type Opcoes = {
  formato?: 'mp4' | 'webm' | 'mp3';
  trim?: { start?: number; end?: number };
  video?: Record<string, unknown>;
  audio?: Record<string, unknown>;
  onProgress?: (f: number, l: string) => void;
};

export const MIME = { mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg' } as const;
export const semSuporte = () => new Error('Este navegador ainda não sabe mexer em vídeo. No iPhone, atualize o iOS (precisa do 16.4 ou mais novo); no Android ou computador, use o Chrome, Edge ou Firefox atualizado.');
export const erroAbrir = () => new Error('Não consegui abrir este vídeo. O arquivo pode estar danificado, ou o formato (ou o codec dentro dele) não é aceito por este navegador. Tente no Chrome ou Edge, ou converta o vídeo para MP4 antes.');

export function checarSuporte() {
  if (typeof VideoDecoder === 'undefined' || typeof VideoEncoder === 'undefined') throw semSuporte();
}

export async function abrir(file: File) {
  checarSuporte();
  const mb: MB = await import('mediabunny');
  const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
  try {
    if (!(await input.canRead())) throw 0;
  } catch { throw erroAbrir(); }
  return { mb, input };
}

/** Duração em segundos. */
export async function duracao(file: File) {
  const { input } = await abrir(file);
  try { return await input.computeDuration(); } catch { throw erroAbrir(); }
}

/** Mantém a família do arquivo: WEBM/MKV continuam WEBM; o resto (MP4, MOV, 3GP…) vira MP4. */
export async function familia(file: File): Promise<'mp4' | 'webm'> {
  const { input } = await abrir(file);
  const m = (await input.getFormat()).mimeType;
  return /webm|matroska/.test(m) ? 'webm' : 'mp4';
}

/** MP4 só quando o aparelho cria H.264 (é o que o WhatsApp aceita); senão WEBM. */
export async function mp4SeDer(): Promise<'mp4' | 'webm'> {
  const mb: MB = await import('mediabunny');
  return (await mb.canEncodeVideo('avc')) ? 'mp4' : 'webm';
}

/** Converte (ou só copia, quando dá) e devolve o arquivo pronto. */
export async function converter(file: File, o: Opcoes = {}): Promise<Blob> {
  const { mb, input } = await abrir(file);
  const formato = o.formato ?? 'mp4';
  if (formato === 'mp3' && !(await mb.canEncodeAudio('mp3'))) (await import('@mediabunny/mp3-encoder')).registerMp3Encoder();
  const target = new mb.BufferTarget();
  const output = new mb.Output({
    format: formato === 'mp4' ? new mb.Mp4OutputFormat() : formato === 'webm' ? new mb.WebMOutputFormat() : new mb.Mp3OutputFormat(),
    target,
  });
  let c;
  try {
    c = await mb.Conversion.init({ input, output, trim: o.trim, video: o.video as any, audio: o.audio as any, showWarnings: false });
  } catch { throw erroAbrir(); }
  if (!c.isValid) {
    if (c.discardedTracks.some((d) => d.reason === 'undecodable_source_codec')) throw erroAbrir();
    throw new Error(`Este navegador não consegue criar um arquivo ${formato.toUpperCase()} com este vídeo. Tente outro formato ou o Chrome.`);
  }
  c.onProgress = (p) => o.onProgress?.(p, `Processando… ${Math.round(p * 100)}%`);
  try { await c.execute(); } catch { throw new Error('O vídeo parou de ser processado no meio. Se ele for grande, tente um pedaço menor, ou use um computador.'); }
  return new Blob([target.buffer!], { type: MIME[formato] });
}

/** Lê "mm:ss" (ou segundos); vazio devolve `padrao`. */
export function tempo(s: unknown, padrao: number, nome: string) {
  const txt = String(s ?? '').trim();
  if (!txt) return padrao;
  const t = parseTime(txt);
  if (Number.isNaN(t)) throw new Error(`Não entendi o ${nome}. Escreva assim: 1:30 (minutos:segundos).`);
  return t;
}

export const nomeBase = (f: File) => f.name.replace(/\.[^.]*$/, '') || 'video';
