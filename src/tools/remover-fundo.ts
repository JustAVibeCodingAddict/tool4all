import { abrir, novoCanvas, salvar, nomeBase } from '../lib/imagem-comum';
import { removerFundo } from '../lib/imagem-fundo';

// Opções: fundo = 'transparente' (PNG) | 'branco' | 'preto' | 'cor' (JPG, usa `cor`, ex.: #00aa00).
export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const f = (input as File[])[0];
  const fundo = String(options.fundo ?? 'transparente');
  const cor = fundo === 'branco' ? '#ffffff' : fundo === 'preto' ? '#000000' : String(options.cor ?? '#ffffff');
  if (fundo === 'cor' && !/^#[0-9a-f]{6}$/i.test(cor)) throw new Error('Escolha uma cor para o fundo.');
  const bmp = await abrir(f); // já na posição certa (HEIC, orientação do celular)
  let png: Blob;
  try {
    const { c, ctx } = novoCanvas(bmp.width, bmp.height);
    ctx.drawImage(bmp, 0, 0);
    png = await removerFundo(await salvar(c, 'image/png'), onProgress);
  } finally { bmp.close(); }
  if (fundo === 'transparente') return [{ name: `${nomeBase(f)}_sem_fundo.png`, blob: png }];
  onProgress(0.98, 'Pintando o fundo…');
  const fg = await createImageBitmap(png);
  const { c, ctx } = novoCanvas(fg.width, fg.height);
  ctx.fillStyle = cor; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(fg, 0, 0); fg.close();
  const blob = await salvar(c, 'image/jpeg', 0.95);
  onProgress(1, 'Pronto!');
  return [{ name: `${nomeBase(f)}_fundo_${fundo === 'cor' ? 'colorido' : fundo}.jpg`, blob }];
}
