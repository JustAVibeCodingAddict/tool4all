import { abrir, desenhar, novoCanvas, salvar, nomeBase, tipoDe, EXT } from '../lib/imagem-comum';

// Opções: x, y, largura, altura (px da foto já na posição certa), estilo ('borrado' | 'quadradinhos'), forca ('leve' | 'media' | 'forte').
// Reduz a área e amplia de volta (funciona em qualquer navegador, inclusive Safari, que não tem filtro de blur no canvas).
export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const f = (input as File[])[0];
  const bmp = await abrir(f);
  try {
    onProgress(0.4, 'Borrando…');
    const x = Math.round(Number(options.x) || 0), y = Math.round(Number(options.y) || 0);
    const w = Math.round(Number(options.largura)), h = Math.round(Number(options.altura));
    if (!(w >= 1 && h >= 1) || x < 0 || y < 0 || x + w > bmp.width || y + h > bmp.height)
      throw new Error(`A área escolhida sai da foto (a foto tem ${bmp.width}×${bmp.height}). Confira posição, largura e altura.`);
    const tipo = tipoDe(f);
    const { c, ctx } = desenhar(bmp, bmp.width, bmp.height, tipo === 'image/jpeg');
    // Número de "quadradinhos" no lado maior: menos = mais escondido.
    const blocos = ({ leve: 14, media: 8, forte: 4 } as Record<string, number>)[String(options.forca)] ?? 8;
    const k = Math.max(w, h) / blocos;
    const pequeno = novoCanvas(Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k)));
    pequeno.ctx.drawImage(bmp, x, y, w, h, 0, 0, pequeno.c.width, pequeno.c.height);
    ctx.imageSmoothingEnabled = options.estilo === 'borrado';
    ctx.drawImage(pequeno.c, 0, 0, pequeno.c.width, pequeno.c.height, x, y, w, h);
    const blob = await salvar(c, tipo, 0.95);
    onProgress(1, 'Pronto!');
    return [{ name: `${nomeBase(f)}_borrada.${EXT[tipo]}`, blob }];
  } finally { bmp.close(); }
}
