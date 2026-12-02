import { abrir, novoCanvas, salvar } from '../lib/imagem-comum';

const MAX_LADO = 12000, MAX_AREA = 60_000_000; // acima disso o celular não consegue montar a imagem

export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  if (files.length < 2) throw new Error('Escolha pelo menos 2 fotos para juntar.');
  const lado = options.direcao !== 'vertical';
  const gap = Math.max(0, Math.round(Number(options.espaco) || 0));
  const bmps: ImageBitmap[] = [];
  try {
    for (const [i, f] of files.entries()) { onProgress(i / files.length / 2, `Abrindo foto ${i + 1} de ${files.length}…`); bmps.push(await abrir(f)); }
    // Todas ficam com a mesma altura (lado a lado) ou largura (em cima e embaixo): a menor, para não esticar nenhuma.
    const ref = Math.min(...bmps.map((b) => (lado ? b.height : b.width)));
    const itens = bmps.map((b) => {
      const k = ref / (lado ? b.height : b.width);
      return { b, w: Math.round(b.width * k), h: Math.round(b.height * k) };
    });
    let W = lado ? itens.reduce((s, i) => s + i.w, 0) + gap * (itens.length - 1) : ref;
    let H = lado ? ref : itens.reduce((s, i) => s + i.h, 0) + gap * (itens.length - 1);
    const k = Math.min(1, MAX_LADO / Math.max(W, H), Math.sqrt(MAX_AREA / (W * H)));
    W = Math.round(W * k); H = Math.round(H * k);
    const { c, ctx } = novoCanvas(W, H, true);
    let pos = 0;
    for (const [i, it] of itens.entries()) {
      onProgress(0.5 + i / itens.length / 2, 'Montando a imagem…');
      const w = Math.round(it.w * k), h = Math.round(it.h * k);
      if (lado) ctx.drawImage(it.b, pos, 0, w, h); else ctx.drawImage(it.b, 0, pos, w, h);
      pos += (lado ? w : h) + Math.round(gap * k);
    }
    const blob = await salvar(c, 'image/jpeg', 0.92);
    onProgress(1, 'Pronto!');
    return [{ name: 'fotos_juntas.jpg', blob }];
  } finally { bmps.forEach((b) => b.close()); }
}
