import { abrir, novoCanvas, salvar, nomeBase, tipoDe, EXT } from '../lib/imagem-comum';

export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  const graus = Number(options.giro ?? 90);
  const espelho = String(options.espelho ?? 'nenhum');
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Girando foto ${i + 1} de ${files.length}…`);
    const bmp = await abrir(f);
    const tipo = tipoDe(f);
    const lado = graus % 180 !== 0;
    const { c, ctx } = novoCanvas(lado ? bmp.height : bmp.width, lado ? bmp.width : bmp.height, tipo === 'image/jpeg');
    ctx.translate(c.width / 2, c.height / 2);
    ctx.scale(espelho === 'horizontal' ? -1 : 1, espelho === 'vertical' ? -1 : 1);
    ctx.rotate((graus * Math.PI) / 180);
    ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
    bmp.close();
    out.push({ name: `${nomeBase(f)}_girada.${EXT[tipo]}`, blob: await salvar(c, tipo, 0.95) });
  }
  onProgress(1, 'Pronto!');
  return out;
}
