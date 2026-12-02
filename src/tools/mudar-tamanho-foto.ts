import { abrir, desenhar, salvar, nomeBase, tipoDe, EXT } from '../lib/imagem-comum';

export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const f = (input as File[])[0];
  const bmp = await abrir(f);
  try {
    onProgress(0.3, 'Mudando o tamanho…');
    const pct = options.unidade === 'pct';
    let W = Number(options.largura) || 0, H = Number(options.altura) || 0;
    if (pct) { W = (bmp.width * W) / 100; H = (bmp.height * H) / 100; }
    if (options.manter !== false) {
      if (W > 0) H = (bmp.height * W) / bmp.width;
      else if (H > 0) W = (bmp.width * H) / bmp.height;
    }
    W = Math.round(W); H = Math.round(H);
    if (W < 1 || H < 1) throw new Error('Preencha a largura e a altura (ou só a largura, com "Manter a proporção" ligado).');
    if (W * H > 100_000_000) throw new Error('O tamanho pedido é grande demais para o aparelho. Peça uma foto menor.');
    const tipo = tipoDe(f);
    const { c } = desenhar(bmp, W, H, tipo === 'image/jpeg');
    const blob = await salvar(c, tipo, 0.92);
    onProgress(1, 'Pronto!');
    return [{ name: `${nomeBase(f)}_${W}x${H}.${EXT[tipo]}`, blob }];
  } finally { bmp.close(); }
}
