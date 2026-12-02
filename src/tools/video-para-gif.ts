import { abrir, erroAbrir, nomeBase, tempo } from '../lib/video-core';

const MAX = 15; // segundos: GIF grande demais trava o celular

export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const file = (input as File[])[0];
  const { mb, input: inp } = await abrir(file);
  const trilha = await inp.getPrimaryVideoTrack();
  if (!trilha || !(await trilha.canDecode())) throw erroAbrir();
  const dur = await inp.computeDuration();
  const ini = tempo(o.inicio, 0, 'início');
  const fim = Math.min(dur, tempo(o.fim, ini + 5, 'fim'));
  if (fim <= ini) throw new Error('O fim precisa ser depois do início.');
  if (fim - ini > MAX) throw new Error(`Escolha um pedaço de até ${MAX} segundos. GIFs longos ficam pesados demais.`);
  const largura = Math.min(Number(o.largura) || 480, trilha.displayWidth);
  const fps = Number(o.fps) || 10;
  const altura = Math.max(2, Math.round((trilha.displayHeight * largura) / trilha.displayWidth));

  // @ts-ignore gifenc não traz tipos
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
  const gif = GIFEncoder();
  const n = Math.max(1, Math.floor((fim - ini) * fps));
  const tempos = Array.from({ length: n }, (_, i) => ini + i / fps);
  const sink = new mb.CanvasSink(trilha, { width: largura, height: altura, fit: 'fill' });
  let i = 0;
  for await (const q of sink.canvasesAtTimestamps(tempos)) {
    if (q) {
      const ctx = q.canvas.getContext('2d') as CanvasRenderingContext2D;
      const { data } = ctx.getImageData(0, 0, largura, altura);
      const paleta = quantize(data, 256);
      gif.writeFrame(applyPalette(data, paleta), largura, altura, { palette: paleta, delay: Math.round(1000 / fps) });
    }
    onProgress(++i / n, `Montando o GIF… quadro ${i} de ${n}`);
  }
  gif.finish();
  return [{ name: `${nomeBase(file)}.gif`, blob: new Blob([gif.bytes()], { type: 'image/gif' }) }];
}
