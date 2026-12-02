import { abrir, novoCanvas, salvar, nomeBase } from '../lib/imagem-comum';

const PX_CM = 300 / 2.54; // 300 dpi
const FOTO = { w: 354, h: 472 }; // 3x4 cm a 300 dpi
const GAP = 0.4; // cm entre as fotos (a linha de corte passa no meio)

/** Folha com o máximo de cópias 3x4 que cabem, e marcas de corte nas bordas. Devolve também quantas cópias couberam. */
export async function folha(foto: OffscreenCanvas, larg: number, alt: number, margem: number) {
  const cols = Math.floor((larg - 2 * margem + GAP) / (3 + GAP)), linhas = Math.floor((alt - 2 * margem + GAP) / (4 + GAP));
  const { c, ctx } = novoCanvas(larg * PX_CM, alt * PX_CM, true);
  const gw = cols * 3 + (cols - 1) * GAP, gh = linhas * 4 + (linhas - 1) * GAP;
  const x0 = (larg - gw) / 2, y0 = (alt - gh) / 2, p = (cm: number) => Math.round(cm * PX_CM);
  ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  const traco = (ax: number, ay: number, bx: number, by: number) => { ctx.beginPath(); ctx.moveTo(p(ax), p(ay)); ctx.lineTo(p(bx), p(by)); ctx.stroke(); };
  for (let i = 0; i < cols; i++) {
    const x = x0 + i * (3 + GAP);
    for (const xx of [x, x + 3]) { traco(xx, y0 - 0.5, xx, y0 - 0.2); traco(xx, y0 + gh + 0.2, xx, y0 + gh + 0.5); }
    for (let j = 0; j < linhas; j++) ctx.drawImage(foto, p(x), p(y0 + j * (4 + GAP)), p(3), p(4));
  }
  for (let j = 0; j < linhas; j++) {
    const y = y0 + j * (4 + GAP);
    for (const yy of [y, y + 4]) { traco(x0 - 0.5, yy, x0 - 0.2, yy); traco(x0 + gw + 0.2, yy, x0 + gw + 0.5, yy); }
  }
  return { c, copias: cols * linhas };
}

// Opções: x, y, largura, altura (em pixels da foto já na posição certa; a proporção deve ser 3x4) e fundoBranco (true/false).
export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const f = (input as File[])[0];
  const bmp = await abrir(f);
  let png: OffscreenCanvas;
  try {
    const x = Math.round(Number(options.x) || 0), y = Math.round(Number(options.y) || 0);
    const w = Math.round(Number(options.largura)), h = Math.round(Number(options.altura));
    if (!(w >= 1 && h >= 1) || x < 0 || y < 0 || x + w > bmp.width || y + h > bmp.height)
      throw new Error(`A área escolhida sai da foto (a foto tem ${bmp.width}×${bmp.height}). Confira posição e largura.`);
    if (Math.abs(w / h - 0.75) > 0.02) throw new Error('A área precisa ter a proporção 3x4 (largura = 3/4 da altura).');
    // Recorte já em tamanho de trabalho (até o dobro do tamanho final): rápido para a IA e sem perder nitidez.
    const cw = Math.min(w, FOTO.w * 2);
    const { c, ctx } = novoCanvas(cw, Math.round((cw * 4) / 3), true);
    ctx.drawImage(bmp, x, y, w, h, 0, 0, c.width, c.height);
    png = c;
  } finally { bmp.close(); }

  let origem: CanvasImageSource = png;
  if (options.fundoBranco !== false) {
    const { removerFundo } = await import('../lib/imagem-fundo');
    const sem = await removerFundo(await salvar(png, 'image/png'), (fr, l) => onProgress(fr * 0.9, l));
    origem = await createImageBitmap(sem);
  }
  onProgress(0.92, 'Montando a foto e as folhas…');
  const { c: foto, ctx } = novoCanvas(FOTO.w, FOTO.h, true);
  ctx.drawImage(origem, 0, 0, FOTO.w, FOTO.h);
  const base = nomeBase(f);
  const fotoJpg = await salvar(foto, 'image/jpeg', 0.95);
  const f10 = await folha(foto, 15, 10, 0.5); // 10x15 cm deitada: cabe mais cópias
  const a4 = await folha(foto, 21, 29.7, 1);
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  const pg = pdf.addPage([595.28, 841.89]);
  pg.drawImage(await pdf.embedJpg(new Uint8Array(await (await salvar(a4.c, 'image/jpeg', 0.95)).arrayBuffer())), { x: 0, y: 0, width: 595.28, height: 841.89 });
  const pdfBlob = new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' });
  onProgress(1, 'Pronto!');
  return [
    { name: `${base}_3x4.jpg`, blob: fotoJpg },
    { name: `${base}_folha_10x15_${f10.copias}_copias.jpg`, blob: await salvar(f10.c, 'image/jpeg', 0.95) },
    { name: `${base}_folha_A4_${a4.copias}_copias.pdf`, blob: pdfBlob },
  ];
}
