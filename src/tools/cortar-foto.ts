import { abrir, novoCanvas, salvar, nomeBase, tipoDe, EXT } from '../lib/imagem-comum';

// Opções: x, y, largura, altura em pixels da foto já na posição certa (a mesma que a página mostra).
export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const f = (input as File[])[0];
  const bmp = await abrir(f);
  try {
    onProgress(0.4, 'Cortando…');
    const x = Math.round(Number(options.x) || 0), y = Math.round(Number(options.y) || 0);
    const w = Math.round(Number(options.largura)), h = Math.round(Number(options.altura));
    if (!(w >= 1 && h >= 1) || x < 0 || y < 0 || x + w > bmp.width || y + h > bmp.height)
      throw new Error(`A área escolhida sai da foto (a foto tem ${bmp.width}×${bmp.height}). Confira posição, largura e altura.`);
    const tipo = tipoDe(f);
    const { c, ctx } = novoCanvas(w, h, tipo === 'image/jpeg');
    ctx.drawImage(bmp, x, y, w, h, 0, 0, w, h);
    const blob = await salvar(c, tipo, 0.95);
    onProgress(1, 'Pronto!');
    return [{ name: `${nomeBase(f)}_cortada.${EXT[tipo]}`, blob }];
  } finally { bmp.close(); }
}
