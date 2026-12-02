import { abrir, converter, mp4SeDer } from '../lib/video-core';
import { ladoMenor } from '../lib/video-math';

type P = (f: number, l: string) => void;
const MB = 1048576;
const AUDIO_BPS = 96_000;

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: P) {
  const file = (input as File[])[0];
  const mb = o.alvo === 'outro' ? Number(o.mb) : Number(o.alvo);
  if (!(mb >= 0.1)) throw new Error('Escreva o tamanho máximo em MB (0,1 ou mais).');
  const limite = mb * MB * 0.93; // folga para o contêiner e para o áudio variar
  if (file.size <= limite) throw new Error(`Este vídeo já tem ${(file.size / MB).toFixed(1).replace('.', ',')} MB, que cabe nos ${mb} MB. Não precisa diminuir.`);

  const { input: inp } = await abrir(file);
  const [dur, trilha] = await Promise.all([inp.computeDuration(), inp.getPrimaryVideoTrack()]);
  if (!trilha) throw new Error('Não achei imagem neste arquivo. Ele é mesmo um vídeo?');
  const formato = await mp4SeDer();
  const aviso = formato === 'webm' ? 'Este aparelho não cria o MP4 do WhatsApp; vou salvar em WEBM. ' : '';

  let bps = (limite * 8) / dur - AUDIO_BPS;
  const longo = `Este vídeo é longo demais (${Math.round(dur / 60)} min) para caber em ${mb} MB com qualidade. Corte o vídeo antes (ferramenta “Cortar vídeo”) ou escolha um limite maior.`;
  if (bps < 120_000) throw new Error(longo);
  const w0 = trilha.displayWidth, h0 = trilha.displayHeight;
  const par = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    const k = ladoMenor(bps, Math.min(w0, h0)) / Math.min(w0, h0);
    const video = { bitrate: Math.round(bps), width: par(w0 * k), height: par(h0 * k), fit: 'fill' };
    const blob = await converter(file, {
      formato, video, audio: { bitrate: AUDIO_BPS },
      onProgress: (f, l) => onProgress((tentativa + f) / 4, `${aviso}${tentativa ? `Ainda grande, tentando de novo (${tentativa + 1}). ` : ''}${l}`),
    });
    if (blob.size <= limite) {
      onProgress(1, 'Pronto!');
      return [{ name: `video_${mb}mb.${formato}`, blob }];
    }
    bps = bps * (limite / blob.size) * 0.9;
    if (bps < 120_000) throw new Error(longo);
  }
  throw new Error(longo);
}
